import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { verifyMobileToken, signMobileAccessToken } from "@/lib/jwt"

export async function POST(req: Request) {
  try {
    const { refreshToken } = await req.json()

    if (!refreshToken) {
      return NextResponse.json({ error: "Missing refresh token" }, { status: 401 })
    }

    const decoded = await verifyMobileToken(refreshToken)
    if (!decoded || decoded.type !== "refresh" || decoded.role !== "GUARD") {
      return NextResponse.json({ error: "Invalid refresh token" }, { status: 401 })
    }

    // Verify token exists in database to prevent revoked tokens from working
    const guard = await prisma.securityGuard.findUnique({
      where: { id: decoded.sub as string },
    })

    if (!guard || guard.refreshToken !== refreshToken || guard.status !== "ACTIVE") {
      return NextResponse.json({ error: "Token revoked or user inactive" }, { status: 401 })
    }

    // Generate new Access Token
    const accessTokenPayload = {
      sub: guard.id,
      role: "GUARD",
      estateId: guard.estateId,
    }

    const accessToken = await signMobileAccessToken(accessTokenPayload)

    return NextResponse.json({ accessToken })

  } catch (error) {
    console.error("Security refresh error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
