import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"

export async function GET() {
  try {
    const session = await auth()
    
    if (!session || !session.user?.aggregatorId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { role, aggregatorId, estateId } = session.user

    // 1. Resolve Estate IDs based on role
    let estates: any[] = []
    if (role === "AGGREGATOR_ADMIN") {
      estates = await prisma.estate.findMany({
        where: { aggregatorId: aggregatorId }
      })
    } else if (role === "ESTATE_MANAGER" && estateId) {
      estates = await prisma.estate.findMany({
        where: { id: estateId }
      })
    }

    const estateIds = estates.map(e => e.id)

    if (estateIds.length === 0) {
      return NextResponse.json({
        totalResidents: 0,
        totalBilled: 0,
        totalPaid: 0,
        totalPending: 0,
        totalOverdue: 0,
        totalVisitors: 0,
        checkedInVisitors: 0,
        checkedOutVisitors: 0,
        preRegisteredVisitors: 0,
        recentInvoices: [],
        recentVisitors: [],
        recentAnnouncements: [],
        monthlyStats: getEmptyMonthlyStats()
      })
    }

    // 2. Dynamic Seeding of demo data if the first estate has 0 residents
    // This ensures a stunning experience on an empty database
    const residentsCount = await prisma.resident.count({
      where: { estateId: { in: estateIds } }
    })

    if (residentsCount === 0) {
      await seedDemoData(estateIds[0])
    }

    // 3. Fetch Real Stats from Database
    const totalResidents = await prisma.resident.count({
      where: { estateId: { in: estateIds } }
    })

    const invoices = await prisma.invoice.findMany({
      where: { resident: { estateId: { in: estateIds } } }
    })

    let totalBilled = 0
    let totalPaid = 0
    let totalPending = 0
    let totalOverdue = 0

    invoices.forEach(inv => {
      totalBilled += inv.amount
      if (inv.status === "PAID") {
        totalPaid += inv.amount
      } else if (inv.status === "PENDING") {
        totalPending += inv.amount
      } else if (inv.status === "OVERDUE") {
        totalOverdue += inv.amount
      }
    })

    const visitors = await prisma.visitor.findMany({
      where: { resident: { estateId: { in: estateIds } } }
    })

    const totalVisitors = visitors.length
    const checkedInVisitors = visitors.filter(v => v.checkedInAt && !v.checkedOutAt).length
    const checkedOutVisitors = visitors.filter(v => v.checkedOutAt).length
    const preRegisteredVisitors = visitors.filter(v => !v.checkedInAt).length

    const recentInvoices = await prisma.invoice.findMany({
      where: { resident: { estateId: { in: estateIds } } },
      include: { resident: true },
      orderBy: { createdAt: "desc" },
      take: 6
    })

    const recentVisitors = await prisma.visitor.findMany({
      where: { resident: { estateId: { in: estateIds } } },
      include: { resident: true },
      orderBy: { visitDate: "desc" },
      take: 6
    })

    const recentAnnouncements = await prisma.announcement.findMany({
      where: { estateId: { in: estateIds } },
      orderBy: { createdAt: "desc" },
      take: 4
    })

    // 4. Calculate monthly stats for SVG charts based on invoice data
    const monthlyStats = getMonthlyStatsFromInvoices(invoices)

    return NextResponse.json({
      totalResidents,
      totalBilled,
      totalPaid,
      totalPending,
      totalOverdue,
      totalVisitors,
      checkedInVisitors,
      checkedOutVisitors,
      preRegisteredVisitors,
      recentInvoices,
      recentVisitors,
      recentAnnouncements,
      monthlyStats
    })

  } catch (error: any) {
    console.error("Dashboard api error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

function getEmptyMonthlyStats() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  return months.map(m => ({ month: m, billed: 0, paid: 0 }))
}

function getMonthlyStatsFromInvoices(invoices: any[]) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const stats = months.map(m => ({ month: m, billed: 0, paid: 0 }))

  invoices.forEach(inv => {
    const date = new Date(inv.createdAt)
    const monthName = months[date.getMonth()]
    const bucket = stats.find(s => s.month === monthName)
    if (bucket) {
      bucket.billed += inv.amount
      if (inv.status === "PAID") {
        bucket.paid += inv.amount
      }
    }
  })

  return stats
}

async function seedDemoData(estateId: string) {
  try {
    console.log(`🌱 Seeding demo dashboard data for estate: ${estateId}`)
    
    // Create demo residents
    const r1 = await prisma.resident.create({
      data: {
        estateId,
        firstName: "Emeka",
        lastName: "Okonkwo",
        email: "emeka.okonkwo@gmail.com",
        phone: "+234 803 111 2233",
        unitNumber: "Block C, Flat 12"
      }
    })

    const r2 = await prisma.resident.create({
      data: {
        estateId,
        firstName: "Aisha",
        lastName: "Bello",
        email: "aisha.b@yahoo.com",
        phone: "+234 815 444 5566",
        unitNumber: "Block A, Flat 5"
      }
    })

    const r3 = await prisma.resident.create({
      data: {
        estateId,
        firstName: "David",
        lastName: "Adeleye",
        email: "d.adeleye@outlook.com",
        phone: "+234 708 777 8899",
        unitNumber: "Block H, Flat 2"
      }
    })

    const r4 = await prisma.resident.create({
      data: {
        estateId,
        firstName: "Sarah",
        lastName: "Connor",
        email: "sconnor@skynet.com",
        phone: "+234 902 444 8888",
        unitNumber: "Block F, Flat 1"
      }
    })

    // Create demo invoices (billed across last few months of 2026)
    const currentYear = new Date().getFullYear()

    await prisma.invoice.create({
      data: {
        residentId: r1.id,
        amount: 125000.00,
        description: "Annual Estate Service Charge",
        category: "SERVICE_CHARGE",
        dueDate: new Date(currentYear, 1, 15), // Feb 15
        status: "PAID",
        paidAt: new Date(currentYear, 1, 10),
        paymentReference: "REF-2026-001",
        createdAt: new Date(currentYear, 0, 15) // Jan 15
      }
    })

    await prisma.invoice.create({
      data: {
        residentId: r2.id,
        amount: 85000.00,
        description: "Electricity Utility Bill",
        category: "UTILITY",
        dueDate: new Date(currentYear, 2, 28), // Mar 28
        status: "PAID",
        paidAt: new Date(currentYear, 2, 25),
        paymentReference: "REF-2026-002",
        createdAt: new Date(currentYear, 2, 1) // Mar 1
      }
    })

    await prisma.invoice.create({
      data: {
        residentId: r3.id,
        amount: 45000.00,
        description: "Water Supply Levy",
        category: "UTILITY",
        dueDate: new Date(currentYear, 3, 30), // Apr 30
        status: "PENDING",
        createdAt: new Date(currentYear, 3, 5) // Apr 5
      }
    })

    await prisma.invoice.create({
      data: {
        residentId: r4.id,
        amount: 150000.00,
        description: "Facility Maintenance Fund",
        category: "MAINTENANCE",
        dueDate: new Date(currentYear, 4, 15), // May 15
        status: "OVERDUE",
        createdAt: new Date(currentYear, 4, 1) // May 1
      }
    })

    // Create demo visitors
    await prisma.visitor.create({
      data: {
        residentId: r1.id,
        name: "Festus Egberipou",
        phone: "+234 809 333 4444",
        qrCode: "QR-FESTUS-321",
        visitDate: new Date(),
        checkedInAt: new Date(),
        createdAt: new Date()
      }
    })

    await prisma.visitor.create({
      data: {
        residentId: r2.id,
        name: "Grace Alabi",
        phone: "+234 812 555 6666",
        qrCode: "QR-GRACE-987",
        visitDate: new Date(),
        checkedInAt: new Date(),
        checkedOutAt: new Date(),
        createdAt: new Date()
      }
    })

    await prisma.visitor.create({
      data: {
        residentId: r3.id,
        name: "Tunde Ednut",
        phone: "+234 701 888 9999",
        qrCode: "QR-TUNDE-555",
        visitDate: new Date(new Date().getTime() + 86400000), // Tomorrow
        createdAt: new Date()
      }
    })

    // Create demo announcements
    await prisma.announcement.create({
      data: {
        estateId,
        title: "Scheduled Power Maintenance",
        body: "Please note that the estate power generators will undergo routine servicing on Saturday from 9:00 AM to 12:00 PM. High-draw appliances should be disconnected.",
        priority: "IMPORTANT",
        createdAt: new Date()
      }
    })

    await prisma.announcement.create({
      data: {
        estateId,
        title: "Security Update: QR Codes",
        body: "Starting next Monday, all security gates will strictly require pre-registered guest QR codes for check-in. Walk-in guests must be validated by phone call.",
        priority: "URGENT",
        createdAt: new Date()
      }
    })

  } catch (err) {
    console.error("Failed to seed demo data:", err)
  }
}
