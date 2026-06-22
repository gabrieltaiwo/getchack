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

    // Fetch invoices for this resident
    const invoices = await prisma.invoice.findMany({
      where: { residentId },
      orderBy: { dueDate: "asc" }
    })

    return NextResponse.json(invoices)
  } catch (error: any) {
    console.error("Mobile fetch invoices error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
