import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { signMobileAccessToken, verifyMobileToken } from "@/lib/jwt"
import crypto from "crypto"

export async function POST(req: Request) {
  try {
    const { refreshToken } = await req.json()

    if (!refreshToken) {
      return NextResponse.json({ error: "Refresh token is required" }, { status: 400 })
    }

    const payload = await verifyMobileToken(refreshToken)
    if (!payload || !payload.sub) {
      return NextResponse.json({ error: "Invalid or expired refresh token" }, { status: 401 })
    }

    const refreshHash = crypto.createHash("sha256").update(refreshToken).digest("hex")

    const resident = await prisma.resident.findFirst({
      where: {
        id: payload.sub as string,
        refreshToken: refreshHash,
      }
    })

    if (!resident) {
      return NextResponse.json({ error: "Invalid refresh token or session revoked" }, { status: 401 })
    }

    if (resident.inviteStatus === "REVOKED") {
      return NextResponse.json({ error: "Access revoked by Estate Manager" }, { status: 403 })
    }

    // Generate new access token
    const newPayload = { sub: resident.id, estateId: resident.estateId, role: "RESIDENT" }
    const accessToken = await signMobileAccessToken(newPayload)

    return NextResponse.json({ accessToken })
  } catch (error: any) {
    console.error("Mobile refresh error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
