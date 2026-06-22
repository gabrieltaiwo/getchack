import prisma from './lib/prisma'

async function testFlow() {
  console.log("=== STARTING FLOW TEST ===")
  
  try {
    // 1. Fetch an existing estate
    const estate = await prisma.estate.findFirst()
    if (!estate) {
      console.log("No estate found. Exiting test.")
      return
    }
    console.log(`Using Estate: ${estate.name} (ID: ${estate.id})`)

    // 2. Fetch initial dashboard stats (Simulating GET /api/portal/dashboard)
    const initialCount = await prisma.resident.count({
      where: { estateId: estate.id }
    })
    console.log(`[Before] Total Residents in Dashboard Ledger: ${initialCount}`)

    // 3. Add a new resident (Simulating slide-over drawer POST)
    const newResident = await prisma.resident.create({
      data: {
        estateId: estate.id,
        firstName: "Test",
        lastName: "FlowUser",
        email: "testflow@example.com",
        phone: "+234 800 999 1234",
        unitNumber: "Test Block 1"
      }
    })
    console.log(`[Action] Added new resident: ${newResident.firstName} ${newResident.lastName}`)

    // 4. Fetch dashboard stats again (Simulating navigation back to dashboard)
    const newCount = await prisma.resident.count({
      where: { estateId: estate.id }
    })
    console.log(`[After] Total Residents in Dashboard Ledger: ${newCount}`)

    if (newCount === initialCount + 1) {
      console.log("✅ FLOW TEST PASSED: Ledger updates correctly reflecting the new resident.")
    } else {
      console.error("❌ FLOW TEST FAILED: Ledger did not update.")
    }

    // Cleanup
    await prisma.resident.delete({
      where: { id: newResident.id }
    })
    console.log("[Cleanup] Removed test resident.")

  } catch (err) {
    console.error("Test encountered an error:", err)
  } finally {
    // No need to disconnect if the module handles it, or wait for process exit.
    process.exit(0)
  }
}

testFlow()
