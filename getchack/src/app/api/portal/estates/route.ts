import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const session = await auth()
    
    // Only Aggregator Admins can create estates
    if (!session || session.user?.role !== "AGGREGATOR_ADMIN") {
      return NextResponse.json({ error: "Only Aggregator Admins can create estates" }, { status: 403 })
    }

    const { name, address } = await req.json()

    if (!name) {
      return NextResponse.json({ error: "Estate name is required" }, { status: 400 })
    }

    const estate = await prisma.estate.create({
      data: {
        name,
        address,
        aggregatorId: session.user.aggregatorId!,
      },
    })

    return NextResponse.json({
      message: "Estate created successfully",
      estate
    })
  } catch (error: any) {
    console.error("Estate creation error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const session = await auth()
    
    if (!session || !session.user?.aggregatorId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const whereClause: any = { aggregatorId: session.user.aggregatorId }
    
    // If user is an ESTATE_MANAGER, only show their specific estate
    if (session.user.role === "ESTATE_MANAGER" && session.user.estateId) {
      whereClause.id = session.user.estateId
    }

    const estates = await prisma.estate.findMany({
      where: whereClause,
      include: {
        _count: {
          select: { residents: true, managers: true }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(estates)
  } catch (error: any) {
    console.error("Fetch estates error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
