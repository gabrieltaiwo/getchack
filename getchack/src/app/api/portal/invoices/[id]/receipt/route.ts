import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import PDFDocument from "pdfkit"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: invoiceId } = await params

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        resident: {
          include: { estate: true }
        }
      }
    })

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    if (invoice.status !== "PAID") {
      return NextResponse.json({ error: "Cannot generate receipt for unpaid invoice" }, { status: 400 })
    }

    // Generate PDF in memory
    const doc = new PDFDocument({ margin: 50, size: "A4" })
    const buffers: Buffer[] = []

    doc.on("data", buffers.push.bind(buffers))

    // Await the end of the document stream
    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      doc.on("end", () => {
        resolve(Buffer.concat(buffers))
      })
      doc.on("error", reject)

      // Brutalist Style PDF Generation
      
      // Header
      doc.font("Courier-Bold").fontSize(24).text("ESM", { align: "left" })
      doc.fontSize(10).text("ESTATE MANAGER", { align: "left" })
      
      // Horizontal Line
      doc.moveTo(50, 90).lineTo(545, 90).stroke()

      doc.moveDown(2)

      // Receipt Title
      doc.font("Courier-Bold").fontSize(20).text("OFFICIAL RECEIPT", { align: "right" })
      
      doc.moveDown(2)

      // Details
      doc.font("Courier").fontSize(12)
      doc.text(`Receipt No: ${invoice.paymentReference || invoice.id.substring(0,8).toUpperCase()}`)
      doc.text(`Date Paid: ${invoice.paidAt ? new Date(invoice.paidAt).toLocaleString() : new Date().toLocaleString()}`)
      
      doc.moveDown(1)
      doc.text(`Tenant: ${invoice.resident.firstName} ${invoice.resident.lastName}`)
      doc.text(`Unit: ${invoice.resident.unitNumber}`)
      if (invoice.resident.estate) {
        doc.text(`Estate: ${invoice.resident.estate.name}`)
      }

      doc.moveDown(2)

      // Table Header Line
      doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke()
      doc.moveDown(0.5)

      // Item
      const itemY = doc.y
      doc.font("Courier-Bold").text("DESCRIPTION", 50, itemY)
      doc.text("AMOUNT (NGN)", 400, itemY, { align: "right" })
      
      doc.moveDown(0.5)
      doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke()
      doc.moveDown(1)

      // Item Data
      const valY = doc.y
      doc.font("Courier").text(invoice.description, 50, valY, { width: 300 })
      doc.text(invoice.amount.toLocaleString(), 400, valY, { align: "right" })

      doc.moveDown(2)
      doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke()
      doc.moveDown(1)

      // Total
      const totalY = doc.y
      doc.font("Courier-Bold").fontSize(14).text("TOTAL PAID:", 50, totalY)
      doc.text(invoice.amount.toLocaleString(), 400, totalY, { align: "right" })

      // Footer
      doc.fontSize(10).font("Courier").fillColor("gray").text("This is an electronically generated receipt.", 50, 750, { align: "center" })

      doc.end()
    })

    return new NextResponse(pdfBuffer as any, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="receipt_${invoiceId}.pdf"`,
      },
    })
  } catch (error: any) {
    console.error("PDF generation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
