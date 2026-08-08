import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { signMobileAccessToken, signMobileRefreshToken } from "@/lib/jwt"
import { rateLimit, getClientIp } from "@/lib/rateLimit"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  try {
    const ip = await getClientIp()
    const rate = await rateLimit(ip, 5, 60000) // 5 requests per minute

    const rateLimitHeaders = {
      "X-RateLimit-Limit": rate.limit.toString(),
      "X-RateLimit-Remaining": rate.remaining.toString(),
      "X-RateLimit-Reset": rate.resetTime.toString(),
    }

    if (!rate.success) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again in a minute." },
        { status: 429, headers: rateLimitHeaders }
      )
    }

    const { securityId, gateCode } = await req.json()

    if (!securityId || !gateCode) {
      return NextResponse.json(
        { error: "Security ID and Gate Code are required" },
        { status: 400, headers: rateLimitHeaders }
      )
    }

    // Find the guard
    const guard = await prisma.securityGuard.findUnique({
      where: { securityId },
      include: { estate: true }
    })

    if (!guard) {
      return NextResponse.json(
        { error: "Invalid Security ID or Gate Code" },
        { status: 401, headers: rateLimitHeaders }
      )
    }

    // Verify gate code using bcrypt
    const isValidCode = await bcrypt.compare(gateCode, guard.gateCode)
    if (!isValidCode) {
      return NextResponse.json(
        { error: "Invalid Security ID or Gate Code" },
        { status: 401, headers: rateLimitHeaders }
      )
    }

    // Check status
    if (guard.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Access has been revoked or is inactive" },
        { status: 403, headers: rateLimitHeaders }
      )
    }

    // Generate Tokens
    const accessTokenPayload = {
      sub: guard.id,
      role: "GUARD",
      estateId: guard.estateId,
    }

    const refreshTokenPayload = {
      sub: guard.id,
      type: "refresh",
      role: "GUARD"
    }

    // Access token valid for 15 minutes, refresh token for 7 days
    const accessToken = await signMobileAccessToken(accessTokenPayload)
    const refreshToken = await signMobileRefreshToken(refreshTokenPayload)

    // Save refresh token to database
    await prisma.securityGuard.update({
      where: { id: guard.id },
      data: { refreshToken },
    })

    return NextResponse.json({
      accessToken,
      refreshToken,
      guard: {
        id: guard.id,
        name: guard.name,
        estateName: guard.estate.name,
      }
    }, { headers: rateLimitHeaders })

  } catch (error) {
    console.error("Security login error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
