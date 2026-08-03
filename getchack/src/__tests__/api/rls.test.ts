import prisma, { withTenant, tenantStorage } from "@/lib/prisma"

describe("Row Level Security (RLS) Tenant Isolation", () => {
  it("should propagate tenantId in AsyncLocalStorage context", async () => {
    const mockTenantId = "tenant-abc-123"
    
    expect(tenantStorage.getStore()?.tenantId).toBeUndefined()

    await withTenant(mockTenantId, async () => {
      expect(tenantStorage.getStore()?.tenantId).toBe(mockTenantId)
    })

    expect(tenantStorage.getStore()?.tenantId).toBeUndefined()
  })

  it("should wrap query in a transaction setting app.current_tenant_id if tenantId is set", async () => {
    const mockTenantId = "tenant-xyz-789"
    
    const baseClient = (globalThis as any).prismaGlobal || prisma

    // Spy on basePrisma transaction and executeRaw
    const transactionSpy = jest.spyOn(baseClient, "$transaction").mockResolvedValue([1, ["mock-invoice"]])
    const executeRawSpy = jest.spyOn(baseClient, "$executeRaw").mockResolvedValue(1)

    await withTenant(mockTenantId, async () => {
      // Trigger a model operation (e.g. invoice query)
      const result = await prisma.invoice.findMany({
        where: { id: "1" }
      })

      // Verify that the query interceptor executed and returned the mocked transaction result
      expect(result).toEqual(["mock-invoice"])
      expect(transactionSpy).toHaveBeenCalled()
      expect(executeRawSpy).toHaveBeenCalledWith(
        expect.arrayContaining(["SELECT set_config('app.current_tenant_id', ", ", true)"]),
        mockTenantId
      )
    })

    transactionSpy.mockRestore()
    executeRawSpy.mockRestore()
  })
})
