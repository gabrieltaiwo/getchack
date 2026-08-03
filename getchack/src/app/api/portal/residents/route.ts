import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma, { withTenant } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await auth()
    
    // Scoped check: Manager must be assigned to an estate
    if (!session || !session.user?.estateId) {
      return NextResponse.json({ error: "Unauthorized: No estate assigned" }, { status: 403 })
    }

    const aggregatorId = session.user.aggregatorId as string
    if (!aggregatorId) {
      return NextResponse.json({ error: "Unauthorized: No aggregator assigned" }, { status: 403 })
    }

    return await withTenant(aggregatorId, async () => {
      const residents = await prisma.resident.findMany({
        where: { estateId: session.user.estateId },
        include: {
          _count: {
            select: { visitors: true, invoices: true }
          }
        },
        orderBy: { firstName: "asc" }
      })

      return NextResponse.json(residents)
    })
  } catch (error: any) {
    console.error("Fetch residents error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth()
    
    if (!session || !session.user?.estateId) {
      return NextResponse.json({ error: "Unauthorized: No estate assigned" }, { status: 403 })
    }

    const aggregatorId = session.user.aggregatorId as string
    if (!aggregatorId) {
      return NextResponse.json({ error: "Unauthorized: No aggregator assigned" }, { status: 403 })
    }

    const { firstName, lastName, email, phone, unitNumber } = await req.json()

    if (!firstName || !lastName || !phone || !unitNumber) {
      return NextResponse.json({ error: "Missing required fields: firstName, lastName, phone, unitNumber" }, { status: 400 })
    }

    // Generate a secure 6-digit access code for the mobile app
    const accessCode = Math.floor(100000 + Math.random() * 900000).toString()

    return await withTenant(aggregatorId, async () => {
      const resident = await prisma.resident.create({
        data: {
          firstName,
          lastName,
          email,
          phone,
          unitNumber,
          estateId: session.user.estateId,
          accessCode,
          inviteStatus: "PENDING",
        },
      })

      return NextResponse.json({
        message: "Resident added successfully",
        resident
      })
    })
  } catch (error: any) {
    console.error("Create resident error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
