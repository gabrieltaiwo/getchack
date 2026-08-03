import { POST, GET } from "@/app/api/portal/invoices/route"
import prisma from "@/lib/prisma"
import { auth } from "@/auth"

// Mock dependencies
jest.mock("@/lib/prisma", () => {
  return {
    __esModule: true,
    default: {
      invoice: {
        findMany: jest.fn(),
        create: jest.fn(),
      },
      resident: {
        findFirst: jest.fn(),
      }
    },
    withTenant: jest.fn((tenantId, callback) => callback())
  }
})

jest.mock("@/auth", () => ({
  auth: jest.fn(),
}))

describe("Invoices API", () => {
  const mockEstateId = "estate-123"
  const mockResidentId = "resident-456"

  beforeEach(() => {
    jest.clearAllMocks()
    ;(auth as jest.Mock).mockResolvedValue({
      user: { id: "user-1", estateId: mockEstateId, aggregatorId: "aggregator-123" }
    })
  })

  it("should create an invoice successfully", async () => {
    // Mock the resident lookup to return success
    ;(prisma.resident.findFirst as jest.Mock).mockResolvedValue({
      id: mockResidentId,
      estateId: mockEstateId
    })

    const newInvoice = {
      id: "inv-789",
      amount: 500,
      status: "PENDING"
    }

    ;(prisma.invoice.create as jest.Mock).mockResolvedValue(newInvoice)

    const req = new Request("http://localhost/api/portal/invoices", {
      method: "POST",
      body: JSON.stringify({
        residentId: mockResidentId,
        amount: 500,
        description: "Monthly Service Charge",
        category: "MAINTENANCE",
        dueDate: "2026-06-01"
      })
    })

    const res = await POST(req)
    expect(res.status).toBe(201)
    
    const data = await res.json()
    expect(data.amount).toBe(500)
    expect(prisma.resident.findFirst).toHaveBeenCalledWith({
      where: { id: mockResidentId, estateId: mockEstateId }
    })
    expect(prisma.invoice.create).toHaveBeenCalled()
  })

  it("should reject invoice creation if resident is not in manager's estate", async () => {
    // Mock the resident lookup to return null (not found in manager's estate)
    ;(prisma.resident.findFirst as jest.Mock).mockResolvedValue(null)

    const req = new Request("http://localhost/api/portal/invoices", {
      method: "POST",
      body: JSON.stringify({
        residentId: "unauthorized-resident",
        amount: 500,
        description: "Security Levy",
        category: "SECURITY",
        dueDate: "2026-06-01"
      })
    })

    const res = await POST(req)
    expect(res.status).toBe(404)
    
    const data = await res.json()
    expect(data.error).toBe("Resident not found or unauthorized")
    expect(prisma.invoice.create).not.toHaveBeenCalled()
  })
})
