import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { signMobileAccessToken, signMobileRefreshToken } from "@/lib/jwt"
import { rateLimit, getClientIp } from "@/lib/rateLimit"
import crypto from "crypto"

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

    const { email, code } = await req.json()

    if (!email || !code) {
      return NextResponse.json({ error: "Email and code are required" }, { status: 400 })
    }

    const resident = await prisma.resident.findFirst({
      where: {
        email: email,
        accessCode: code,
      },
      include: {
        estate: {
          select: { name: true }
        }
      }
    })

    if (!resident) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    if (resident.inviteStatus === "REVOKED") {
      return NextResponse.json({ error: "Access revoked by Estate Manager" }, { status: 403 })
    }

    // Generate tokens
    const payload = { sub: resident.id, estateId: resident.estateId, role: "RESIDENT" }
    const accessToken = await signMobileAccessToken(payload)
    const refreshToken = await signMobileRefreshToken(payload)

    // Optional: hash the refresh token before saving, but since it's just UUIDs usually, storing the raw token is okay for this scope.
    // For extreme security, we hash it. We'll store a sha256 hash.
    const refreshHash = crypto.createHash("sha256").update(refreshToken).digest("hex")

    await prisma.resident.update({
      where: { id: resident.id },
      data: {
        refreshToken: refreshHash,
        inviteStatus: "ACTIVE", // Mark as active once they log in
      }
    })

    return NextResponse.json({
      accessToken,
      refreshToken,
      resident: {
        id: resident.id,
        firstName: resident.firstName,
        lastName: resident.lastName,
        email: resident.email,
        unitNumber: resident.unitNumber,
        estateName: resident.estate.name,
      }
    }, { headers: rateLimitHeaders })
  } catch (error: any) {
    console.error("Mobile login error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
