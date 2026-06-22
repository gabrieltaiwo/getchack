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

    if (!decoded || !decoded.sub || decoded.role !== "SECURITY_GUARD") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const guardId = decoded.sub as string
    const guard = await prisma.securityGuard.findUnique({
      where: { id: guardId }
    })

    if (!guard || guard.status !== "ACTIVE") {
      return NextResponse.json({ error: "Unauthorized or Inactive Guard" }, { status: 403 })
    }

    const { qrCode } = await req.json()
    if (!qrCode) {
      return NextResponse.json({ error: "QR Code is required" }, { status: 400 })
    }

    // Find the pass
    const pass = await prisma.visitor.findUnique({
      where: { qrCode },
      include: {
        resident: true
      }
    })

    if (!pass) {
      return NextResponse.json({ error: "Invalid Pass: Not found" }, { status: 404 })
    }

    // Ensure the pass is for the same estate as the guard
    if (pass.resident.estateId !== guard.estateId) {
      return NextResponse.json({ error: "Invalid Pass: Belongs to another estate" }, { status: 403 })
    }

    // Check if the pass is already used
    if (pass.checkedInAt) {
      return NextResponse.json({ 
        error: "Pass already used", 
        pass 
      }, { status: 400 })
    }

    // Check visitDate (Simple check if it matches today's date in UTC, or just allow it if it hasn't been used)
    // For MVP, we will just mark it as checked in if it hasn't been checked in yet.

    const updatedPass = await prisma.visitor.update({
      where: { id: pass.id },
      data: { checkedInAt: new Date() },
      include: { resident: true }
    })

    return NextResponse.json({ message: "Pass verified successfully", pass: updatedPass })
  } catch (error: any) {
    console.error("Verify pass error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
