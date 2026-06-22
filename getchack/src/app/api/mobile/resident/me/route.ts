import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { verifyMobileToken } from "@/lib/jwt"

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing or invalid authorization header" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const payload = await verifyMobileToken(token)

    if (!payload || !payload.sub) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 })
    }

    const resident = await prisma.resident.findUnique({
      where: { id: payload.sub as string },
      include: {
        estate: {
          select: { name: true }
        }
      }
    })

    if (!resident) {
      return NextResponse.json({ error: "Resident not found" }, { status: 404 })
    }

    if (resident.inviteStatus === "REVOKED") {
      return NextResponse.json({ error: "Access revoked by Estate Manager" }, { status: 403 })
    }

    return NextResponse.json({
      id: resident.id,
      firstName: resident.firstName,
      lastName: resident.lastName,
      email: resident.email,
      phone: resident.phone,
      unitNumber: resident.unitNumber,
      estateName: resident.estate.name,
      inviteStatus: resident.inviteStatus,
    })
  } catch (error: any) {
    console.error("Mobile /me error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
