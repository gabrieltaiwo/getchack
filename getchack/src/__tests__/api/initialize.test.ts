import { POST } from "@/app/api/payments/initialize/route"
import prisma from "@/lib/prisma"

// Mock fetch for Paystack
global.fetch = jest.fn()

jest.mock("@/lib/prisma", () => ({
  invoice: {
    findUnique: jest.fn(),
  }
}))

describe("Payment Initialization API", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.PAYSTACK_SECRET_KEY = "sk_test_mock"
  })

  it("should initialize a payment and return the auth url", async () => {
    ;(prisma.invoice.findUnique as jest.Mock).mockResolvedValue({
      id: "inv_123",
      amount: 1000,
      status: "PENDING",
      residentId: "res_abc",
      resident: {
        email: "test@resident.com"
      }
    })

    ;(global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          authorization_url: "https://checkout.paystack.com/abcdef",
          access_code: "abcdef",
          reference: "ref_123"
        }
      })
    })

    const req = new Request("http://localhost/api/payments/initialize", {
      method: "POST",
      body: JSON.stringify({
        invoiceId: "inv_123",
        email: "test@resident.com"
      })
    })

    const res = await POST(req)
    expect(res.status).toBe(200)

    const data = await res.json()
    expect(data.authorization_url).toBe("https://checkout.paystack.com/abcdef")
    expect(data.access_code).toBe("abcdef")
    
    // Verify fetch was called with correct structure
    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.paystack.co/transaction/initialize",
      expect.objectContaining({
        method: "POST",
        headers: {
          Authorization: "Bearer sk_test_mock",
          "Content-Type": "application/json"
        }
      })
    )
  })

  it("should reject if invoice is already paid", async () => {
    ;(prisma.invoice.findUnique as jest.Mock).mockResolvedValue({
      id: "inv_456",
      amount: 500,
      status: "PAID"
    })

    const req = new Request("http://localhost/api/payments/initialize", {
      method: "POST",
      body: JSON.stringify({ invoiceId: "inv_456", email: "test@resident.com" })
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
    
    const data = await res.json()
    expect(data.error).toBe("Invoice is already paid")
    expect(global.fetch).not.toHaveBeenCalled()
  })
})
