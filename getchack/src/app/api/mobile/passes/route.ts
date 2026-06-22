import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { verifyMobileToken } from "@/lib/jwt"

function generateQrCode(): string {
  // Generate a random 6 character string using uppercase letters and numbers
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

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

    const passes = await prisma.visitor.findMany({
      where: { residentId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(passes)
  } catch (error: any) {
    console.error("Fetch passes error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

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
    const { name, phone, visitDate } = await req.json()

    if (!name || !visitDate) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Generate a unique qrCode
    let qrCode = generateQrCode()
    let isUnique = false
    let attempts = 0
    while (!isUnique && attempts < 10) {
      const existing = await prisma.visitor.findUnique({ where: { qrCode } })
      if (!existing) {
        isUnique = true
      } else {
        qrCode = generateQrCode()
        attempts++
      }
    }

    if (!isUnique) {
      return NextResponse.json({ error: "Failed to generate unique code" }, { status: 500 })
    }

    const pass = await prisma.visitor.create({
      data: {
        residentId,
        name,
        phone,
        visitDate: new Date(visitDate),
        qrCode
      }
    })

    return NextResponse.json(pass, { status: 201 })
  } catch (error: any) {
    console.error("Create pass error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
