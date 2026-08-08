import { headers } from "next/headers"

interface RateLimitBucket {
  tokens: number
  lastRefilled: number
}

// Memory cache to track request rates
const cache = new Map<string, RateLimitBucket>()
const MAX_CACHE_SIZE = 10000 // Limit cache size to prevent memory leaks

/**
 * Resolves the client's IP address from incoming headers.
 */
export async function getClientIp(): Promise<string> {
  try {
    const reqHeaders = await headers()
    const forwardedFor = reqHeaders.get("x-forwarded-for")
    if (forwardedFor) {
      return forwardedFor.split(",")[0].trim()
    }
    return reqHeaders.get("x-real-ip") || "127.0.0.1"
  } catch {
    return "127.0.0.1"
  }
}

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  resetTime: number
}

/**
 * Enforces rate limits using an in-memory Token Bucket with LRU eviction.
 * 
 * @param ip Client IP address
 * @param limit Max requests allowed in the window
 * @param windowMs Time window in milliseconds
 */
export async function rateLimit(
  ip: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const now = Date.now()

  // Defensive validation for invalid configuration parameters
  if (limit <= 0 || windowMs <= 0) {
    return {
      success: false,
      limit: Math.max(0, limit),
      remaining: 0,
      resetTime: now,
    }
  }

  // Namespace keys by IP and window/limit signature to isolate different endpoints
  const key = `${ip}:${limit}:${windowMs}`
  let bucket = cache.get(key)
  const refillRate = limit / windowMs // tokens per millisecond

  if (!bucket) {
    bucket = {
      tokens: limit,
      lastRefilled: now,
    }
  } else {
    // Refill tokens based on elapsed time since last refill.
    // Math.max(0, ...) protects against NTP clock synchronization drift running backwards.
    const elapsed = Math.max(0, now - bucket.lastRefilled)
    const tokensToAdd = elapsed * refillRate
    bucket.tokens = Math.min(limit, bucket.tokens + tokensToAdd)
    bucket.lastRefilled = now
  }

  // LRU cache update: delete and re-set to move key to the end of insertion order
  cache.delete(key)
  cache.set(key, bucket)

  // Enforce cache limit to prevent memory leaks
  if (cache.size > MAX_CACHE_SIZE) {
    const oldestKey = cache.keys().next().value
    if (oldestKey !== undefined) {
      cache.delete(oldestKey)
    }
  }

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1
    const remaining = Math.floor(bucket.tokens)
    const resetTime = now + Math.ceil((limit - bucket.tokens) / refillRate)

    return {
      success: true,
      limit,
      remaining,
      resetTime,
    }
  }

  const remaining = Math.floor(bucket.tokens)
  const resetTime = now + Math.ceil((limit - bucket.tokens) / refillRate)

  return {
    success: false,
    limit,
    remaining,
    resetTime,
  }
}
