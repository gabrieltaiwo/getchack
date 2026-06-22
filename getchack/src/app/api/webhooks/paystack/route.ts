import { NextResponse } from "next/server"
import crypto from "crypto"
import prisma from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const rawBody = await req.text()
    const signature = req.headers.get("x-paystack-signature")

    const secret = process.env.PAYSTACK_SECRET_KEY || "sk_test_mock"

    const hash = crypto
      .createHmac("sha512", secret)
      .update(rawBody)
      .digest("hex")

    if (hash !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const event = JSON.parse(rawBody)

    if (event.event === "charge.success") {
      const { reference } = event.data
      
      // We expect the reference to be passed back from paystack
      // Let's assume the payment reference matches our invoice id,
      // or the invoice ID was passed in metadata.invoice_id
      const invoiceId = event.data.metadata?.invoice_id || reference

      if (invoiceId) {
        await prisma.invoice.updateMany({
          where: { id: invoiceId },
          data: {
            status: "PAID",
            paidAt: new Date(),
            paymentReference: reference
          }
        })
      }
    }

    return NextResponse.json({ status: "success" }, { status: 200 })
  } catch (error: any) {
    console.error("Paystack webhook error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
