import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { verifyMobileToken } from "@/lib/jwt"

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const decoded = await verifyMobileToken(token)

    if (!decoded || !decoded.sub || decoded.role !== "RESIDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const residentId = decoded.sub as string
    const { fcmToken } = await req.json()

    if (!fcmToken) {
      return NextResponse.json({ error: "Missing fcmToken" }, { status: 400 })
    }

    await prisma.resident.update({
      where: { id: residentId },
      data: { fcmToken }
    })

    return NextResponse.json({ message: "Token updated successfully" })
  } catch (error: any) {
    console.error("Mobile FCM update error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
