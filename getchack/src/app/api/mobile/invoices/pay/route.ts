import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { verifyMobileToken } from "@/lib/jwt"

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const decoded = await verifyMobileToken(token)

    if (!decoded || !decoded.sub || decoded.role !== "RESIDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const residentId = decoded.sub as string
    const { invoiceId } = await req.json()

    if (!invoiceId) {
      return NextResponse.json({ error: "Missing invoiceId" }, { status: 400 })
    }

    const invoice = await prisma.invoice.findFirst({
      where: { 
        id: invoiceId,
        residentId // Ensure invoice belongs to this resident
      },
      include: { resident: true }
    })

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found or unauthorized" }, { status: 404 })
    }

    if (invoice.status === "PAID") {
      return NextResponse.json({ error: "Invoice is already paid" }, { status: 400 })
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY || "sk_test_mock"
    // For demo purposes, if it's the mock key, return a mock URL
    if (secretKey === "sk_test_mock") {
      return NextResponse.json({
        authorization_url: `https://checkout.paystack.com/mock_${invoice.id}`,
        access_code: `mock_access_${invoice.id}`,
        reference: `mock_ref_${Date.now()}`,
      })
    }

    // Ensure we have an email. If resident doesn't have one, fallback to a generated one for paystack.
    const email = invoice.resident.email || `${invoice.resident.firstName.toLowerCase()}@esm-resident.com`

    // Call Paystack API
    const paystackRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: invoice.amount * 100, // Paystack is in kobo
        metadata: {
          invoice_id: invoice.id,
          resident_id: invoice.residentId,
        },
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/webhooks/paystack/callback`,
      }),
    })

    const paystackData = await paystackRes.json()

    if (!paystackRes.ok) {
      console.error("Paystack API error:", paystackData)
      return NextResponse.json({ error: "Failed to initialize payment" }, { status: 502 })
    }

    return NextResponse.json({
      authorization_url: paystackData.data.authorization_url,
      access_code: paystackData.data.access_code,
      reference: paystackData.data.reference,
    })
  } catch (error: any) {
    console.error("Mobile payment init error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
