import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  try {
    const session = await auth()
    
    // Only Aggregator Admins can onboard Estate Managers
    if (!session || session.user?.role !== "AGGREGATOR_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const { firstName, lastName, email, password, estateId } = await req.json()

    if (!firstName || !lastName || !email || !password || !estateId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Security check: Ensure the estate belongs to this aggregator
    const estate = await prisma.estate.findFirst({
      where: { 
        id: estateId,
        aggregatorId: session.user.aggregatorId!
      }
    })

    if (!estate) {
      return NextResponse.json({ error: "Invalid estate selection or access denied" }, { status: 400 })
    }

    // Check if user exists
    const existingUser = await prisma.manager.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const manager = await prisma.manager.create({
      data: {
        firstName,
        lastName,
        email,
        passwordHash: hashedPassword,
        role: "ESTATE_MANAGER",
        aggregatorId: session.user.aggregatorId,
        estateId,
      },
    })

    return NextResponse.json({
      message: "Estate Manager onboarded successfully",
      data: { id: manager.id, email: manager.email }
    })
  } catch (error: any) {
    console.error("Manager onboarding error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const session = await auth()
    
    if (!session || !session.user?.aggregatorId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const managers = await prisma.manager.findMany({
      where: { 
        aggregatorId: session.user.aggregatorId,
        role: "ESTATE_MANAGER"
      },
      include: {
        estate: {
          select: { name: true }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(managers)

  } catch (error: any) {
    console.error("Fetch managers error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
