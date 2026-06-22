import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  try {
    const { firstName, lastName, email, password, role, aggregatorId } = await req.json()

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if user exists
    const existingUser = await prisma.manager.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.manager.create({
      data: {
        firstName,
        lastName,
        email,
        passwordHash: hashedPassword,
        role: role || "ESTATE_MANAGER",
        aggregatorId: aggregatorId || null,
      },
    })

    return NextResponse.json({ 
      message: "User created successfully",
      user: { id: user.id, email: user.email, role: user.role } 
    })
  } catch (error: any) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
