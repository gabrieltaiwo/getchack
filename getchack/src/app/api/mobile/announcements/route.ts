import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { verifyMobileToken } from "@/lib/jwt"

export async function GET(req: Request) {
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
    
    // Find resident's estateId
    const resident = await prisma.resident.findUnique({
      where: { id: residentId },
      select: { estateId: true }
    })

    if (!resident || !resident.estateId) {
      return NextResponse.json({ error: "Resident or Estate not found" }, { status: 404 })
    }

    // Fetch announcements for this estate
    const announcements = await prisma.announcement.findMany({
      where: { estateId: resident.estateId },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(announcements)
  } catch (error: any) {
    console.error("Mobile fetch announcements error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
