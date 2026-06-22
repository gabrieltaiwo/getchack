import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session || !session.user?.estateId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const resolvedParams = await params
    const id = resolvedParams.id

    // Verify guard belongs to estate
    const guard = await prisma.securityGuard.findUnique({
      where: { id: id, estateId: session.user.estateId },
    })

    if (!guard) {
      return NextResponse.json({ error: "Guard not found" }, { status: 404 })
    }

    await prisma.securityGuard.delete({
      where: { id: id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting guard:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
