import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma, { withTenant } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await auth()
    
    if (!session || !session.user?.estateId) {
      return NextResponse.json({ error: "Unauthorized: No estate assigned" }, { status: 403 })
    }

    const aggregatorId = session.user.aggregatorId as string
    if (!aggregatorId) {
      return NextResponse.json({ error: "Unauthorized: No aggregator assigned" }, { status: 403 })
    }

    return await withTenant(aggregatorId, async () => {
      const invoices = await prisma.invoice.findMany({
        where: {
          resident: {
            estateId: session.user.estateId
          }
        },
        include: {
          resident: {
            select: { firstName: true, lastName: true, unitNumber: true }
          }
        },
        orderBy: { createdAt: "desc" }
      })

      return NextResponse.json(invoices)
    })
  } catch (error: any) {
    console.error("Fetch invoices error:", error)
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

    const body = await req.json()
    const { residentId, amount, description, category, dueDate } = body

    if (!residentId || !amount || !description || !category || !dueDate) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    return await withTenant(aggregatorId, async () => {
      // Ensure the resident belongs to the manager's estate
      const resident = await prisma.resident.findFirst({
        where: {
          id: residentId,
          estateId: session.user.estateId
        }
      })

      if (!resident) {
        return NextResponse.json({ error: "Resident not found or unauthorized" }, { status: 404 })
      }

      const invoice = await prisma.invoice.create({
        data: {
          residentId,
          amount: parseFloat(amount),
          description,
          category,
          dueDate: new Date(dueDate),
          status: "PENDING"
        }
      })

      return NextResponse.json(invoice, { status: 201 })
    })
  } catch (error: any) {
    console.error("Create invoice error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
