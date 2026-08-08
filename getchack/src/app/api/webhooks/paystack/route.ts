import { NextResponse } from "next/server"
import crypto from "crypto"
import prisma from "@/lib/prisma"
import { rateLimit, getClientIp } from "@/lib/rateLimit"

export async function POST(req: Request) {
  try {
    const ip = await getClientIp()
    const rate = await rateLimit(ip, 60, 60000) // 60 requests per minute

    const rateLimitHeaders = {
      "X-RateLimit-Limit": rate.limit.toString(),
      "X-RateLimit-Remaining": rate.remaining.toString(),
      "X-RateLimit-Reset": rate.resetTime.toString(),
    }

    if (!rate.success) {
      return NextResponse.json(
        { error: "Too many webhook requests. Rate limit exceeded." },
        { status: 429, headers: rateLimitHeaders }
      )
    }

    const rawBody = await req.text()
    const signature = req.headers.get("x-paystack-signature")

    const secret = process.env.PAYSTACK_SECRET_KEY
    if (!secret) {
      console.error("FATAL: PAYSTACK_SECRET_KEY is not defined in the environment.")
      return NextResponse.json(
        { error: "Configuration Error: Webhook signing secret is missing" },
        { status: 500 }
      )
    }

    const hash = crypto
      .createHmac("sha512", secret)
      .update(rawBody)
      .digest("hex")

    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 })
    }

    let isValid = false
    try {
      const sigBuffer = Buffer.from(signature, "hex")
      const hashBuffer = Buffer.from(hash, "hex")
      if (sigBuffer.length === hashBuffer.length) {
        isValid = crypto.timingSafeEqual(sigBuffer, hashBuffer)
      }
    } catch {
      isValid = false
    }

    if (!isValid) {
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

    return NextResponse.json({ status: "success" }, { status: 200, headers: rateLimitHeaders })
  } catch (error: any) {
    console.error("Paystack webhook error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
