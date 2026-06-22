import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import Papa from "papaparse"

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const manager = await prisma.manager.findUnique({
      where: { id: session.user.id },
      include: { estate: true }
    })

    if (!manager || !manager.estateId) {
      return NextResponse.json({ error: "Manager profile or associated estate not found" }, { status: 403 })
    }

    const body = await req.json()
    const { csvData } = body

    if (!csvData) {
      return NextResponse.json({ error: "No CSV data provided" }, { status: 400 })
    }

    // Parse CSV
    const parsed = Papa.parse(csvData, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
    })

    if (parsed.errors.length > 0) {
      return NextResponse.json({ error: "Failed to parse CSV", details: parsed.errors }, { status: 400 })
    }

    const rows = parsed.data as any[]
    let importedCount = 0

    // Loop through and insert/skip
    for (const row of rows) {
      const firstName = (row["First Name"] || row["FirstName"] || row["firstName"] || "").trim()
      const lastName = (row["Last Name"] || row["LastName"] || row["lastName"] || "").trim()
      const phone = (row["Phone"] || row["phone"] || row["Phone Number"] || "").trim()
      const unitNumber = (row["Unit Number"] || row["Unit"] || row["unitNumber"] || "").trim()
      const email = (row["Email"] || row["email"] || "").trim()

      if (!firstName || !lastName || !phone || !unitNumber) {
        continue // Skip invalid rows missing mandatory data
      }

      // Check for existing resident in this estate with same phone or unit
      const existing = await prisma.resident.findFirst({
        where: {
          estateId: manager.estateId,
          OR: [
            { phone: phone },
            { unitNumber: unitNumber }
          ]
        }
      })

      if (!existing) {
        const accessCode = Math.floor(100000 + Math.random() * 900000).toString()

        await prisma.resident.create({
          data: {
            firstName,
            lastName,
            email: email || null,
            phone,
            unitNumber,
            estateId: manager.estateId,
            accessCode,
            inviteStatus: "PENDING"
          }
        })
        importedCount++
      }
    }

    return NextResponse.json({ success: true, imported: importedCount, total: rows.length })
  } catch (error: any) {
    console.error("Bulk import error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}
