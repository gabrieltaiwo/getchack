import { rateLimit } from "@/lib/rateLimit"

describe("In-Memory Token Bucket Rate Limiter", () => {
  let originalNow: typeof Date.now

  beforeAll(() => {
    originalNow = Date.now
  })

  afterAll(() => {
    Date.now = originalNow
  })

  it("should enforce request limits and reset windows correctly", async () => {
    const testIp = "192.168.0.45"
    const limit = 3
    const windowMs = 5000 // 5 seconds

    // Baseline mock time
    let mockCurrentTime = 10000000
    Date.now = jest.fn(() => mockCurrentTime)

    // First request (consumes 1, 2 remaining)
    const r1 = await rateLimit(testIp, limit, windowMs)
    expect(r1.success).toBe(true)
    expect(r1.remaining).toBe(2)
    expect(r1.limit).toBe(limit)
    // Math.ceil((3 - 2) / (3 / 5000)) = 1667
    expect(r1.resetTime).toBe(mockCurrentTime + 1667)

    // Second request (consumes 1, 1 remaining)
    const r2 = await rateLimit(testIp, limit, windowMs)
    expect(r2.success).toBe(true)
    expect(r2.remaining).toBe(1)
    // Math.ceil((3 - 1) / (3 / 5000)) = 3334
    expect(r2.resetTime).toBe(mockCurrentTime + 3334)

    // Third request (consumes 1, 0 remaining)
    const r3 = await rateLimit(testIp, limit, windowMs)
    expect(r3.success).toBe(true)
    expect(r3.remaining).toBe(0)
    // Math.ceil((3 - 0) / (3 / 5000)) = 5000
    expect(r3.resetTime).toBe(mockCurrentTime + 5000)

    // Fourth request (should fail)
    const r4 = await rateLimit(testIp, limit, windowMs)
    expect(r4.success).toBe(false)
    expect(r4.remaining).toBe(0)
    expect(r4.resetTime).toBe(mockCurrentTime + 5000)

    // Advance time past the 5-second window
    mockCurrentTime += 5001

    // Fifth request (should succeed again as bucket has refilled)
    const r5 = await rateLimit(testIp, limit, windowMs)
    expect(r5.success).toBe(true)
    expect(r5.remaining).toBe(2)
    expect(r5.resetTime).toBe(mockCurrentTime + 1667)
  })

  it("should evict oldest keys when exceeding cache limit size (LRU)", async () => {
    const limit = 1
    const windowMs = 60000

    // Make request for target IP
    await rateLimit("ip-0", limit, windowMs)
    // Next request immediately should fail (limit exceeded)
    const rFailed = await rateLimit("ip-0", limit, windowMs)
    expect(rFailed.success).toBe(false)

    // Populate cache with 10000 other entries to trigger eviction of "ip-0"
    for (let i = 1; i <= 10000; i++) {
      await rateLimit(`ip-${i}`, limit, windowMs)
    }

    // Now request for "ip-0" should succeed because it was evicted and recreated
    const rSuccess = await rateLimit("ip-0", limit, windowMs)
    expect(rSuccess.success).toBe(true)
  })
})
