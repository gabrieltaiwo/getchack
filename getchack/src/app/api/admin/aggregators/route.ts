import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  try {
    const session = await auth()
    
    // Strict Role Check
    if (session?.user?.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const { companyName, adminFirstName, adminLastName, adminEmail, password } = await req.json()

    if (!companyName || !adminFirstName || !adminLastName || !adminEmail || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if email is already taken
    const existingUser = await prisma.manager.findUnique({
      where: { email: adminEmail }
    })

    if (existingUser) {
      return NextResponse.json({ error: "Email already exists in the system" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    // Atomic Transaction: Aggregator + Admin User
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Aggregator (The Company)
      const aggregator = await tx.aggregator.create({
        data: {
          name: companyName,
          email: adminEmail,
        },
      })

      // 2. Create Aggregator Admin (The User)
      const manager = await tx.manager.create({
        data: {
          firstName: adminFirstName,
          lastName: adminLastName,
          email: adminEmail,
          passwordHash: hashedPassword,
          role: "AGGREGATOR_ADMIN",
          aggregatorId: aggregator.id,
        },
      })

      return { aggregator, manager }
    })

    return NextResponse.json({ 
      success: true,
      message: "Aggregator onboarded successfully",
      data: {
        aggregatorId: result.aggregator.id,
        adminId: result.manager.id
      }
    })

  } catch (error: any) {
    console.error("Aggregator creation error:", error)
    return NextResponse.json({ error: "Failed to create aggregator" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const session = await auth()
    
    if (session?.user?.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const aggregators = await prisma.aggregator.findMany({
      include: {
        _count: {
          select: { estates: true }
        },
        managers: {
            where: { role: "AGGREGATOR_ADMIN" },
            select: { firstName: true, lastName: true, email: true }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(aggregators)

  } catch (error: any) {
    console.error("Fetch aggregators error:", error)
    return NextResponse.json({ error: "Failed to fetch aggregators" }, { status: 500 })
  }
}
