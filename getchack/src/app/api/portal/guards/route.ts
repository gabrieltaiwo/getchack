import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma, { withTenant } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function GET(req: Request) {
  try {
    const session = await auth()
    if (!session || !session.user?.estateId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const aggregatorId = session.user.aggregatorId as string
    if (!aggregatorId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    return await withTenant(aggregatorId, async () => {
      const guards = await prisma.securityGuard.findMany({
        where: { estateId: session.user.estateId },
        orderBy: { createdAt: "desc" },
      })

      const maskedGuards = guards.map((guard) => ({
        ...guard,
        gateCode: "******",
      }))

      return NextResponse.json(maskedGuards)
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session || !session.user?.estateId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const aggregatorId = session.user.aggregatorId as string
    if (!aggregatorId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const { name } = await req.json()
    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    // Generate 8-digit Security ID
    const securityId = Math.floor(10000000 + Math.random() * 90000000).toString()
    
    // Generate 6-digit Gate Code
    const gateCode = Math.floor(100000 + Math.random() * 900000).toString()

    const hashedPassword = await bcrypt.hash(gateCode, 10)

    return await withTenant(aggregatorId, async () => {
      const guard = await prisma.securityGuard.create({
        data: {
          estateId: session.user.estateId,
          name,
          securityId,
          gateCode: hashedPassword,
        },
      })

      return NextResponse.json({
        ...guard,
        gateCode, // return raw code only once upon creation
      })
    })
  } catch (error) {
    console.error("Error creating guard:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
