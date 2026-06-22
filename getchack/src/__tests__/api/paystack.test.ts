import { POST } from "@/app/api/webhooks/paystack/route"
import crypto from "crypto"
import prisma from "@/lib/prisma"

// Mock Prisma
jest.mock("@/lib/prisma", () => ({
  invoice: {
    updateMany: jest.fn(),
  }
}))

describe("Paystack Webhook API", () => {
  const mockSecret = "sk_test_mock"

  beforeEach(() => {
    jest.clearAllMocks()
    process.env.PAYSTACK_SECRET_KEY = mockSecret
  })

  it("should process charge.success event and update invoice to PAID", async () => {
    const payload = {
      event: "charge.success",
      data: {
        reference: "ref_123",
        metadata: {
          invoice_id: "inv_abc123"
        }
      }
    }
    
    const rawBody = JSON.stringify(payload)
    const validSignature = crypto
      .createHmac("sha512", mockSecret)
      .update(rawBody)
      .digest("hex")

    const req = new Request("http://localhost/api/webhooks/paystack", {
      method: "POST",
      headers: new Headers({
        "x-paystack-signature": validSignature,
        "content-type": "application/json"
      }),
      body: rawBody
    })

    const res = await POST(req)
    expect(res.status).toBe(200)

    const data = await res.json()
    expect(data.status).toBe("success")

    // Verify DB was called to update invoice
    expect(prisma.invoice.updateMany).toHaveBeenCalledWith({
      where: { id: "inv_abc123" },
      data: {
        status: "PAID",
        paidAt: expect.any(Date),
        paymentReference: "ref_123"
      }
    })
  })

  it("should reject webhook with invalid signature", async () => {
    const payload = { event: "charge.success", data: { reference: "ref_123" } }
    const rawBody = JSON.stringify(payload)
    
    // Simulate hacker forging signature
    const invalidSignature = "abcdef1234567890badsignature"

    const req = new Request("http://localhost/api/webhooks/paystack", {
      method: "POST",
      headers: new Headers({
        "x-paystack-signature": invalidSignature,
        "content-type": "application/json"
      }),
      body: rawBody
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
    
    const data = await res.json()
    expect(data.error).toBe("Invalid signature")

    // Verify DB was NEVER called
    expect(prisma.invoice.updateMany).not.toHaveBeenCalled()
  })
})
