import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session || !session.user?.estateId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const { action } = await req.json()
    // actions: "SEND_INVITE", "REVOKE"

    const resolvedParams = await params
    const id = resolvedParams.id

    const resident = await prisma.resident.findUnique({
      where: { id: id, estateId: session.user.estateId },
    })

    if (!resident) {
      return NextResponse.json({ error: "Resident not found" }, { status: 404 })
    }

    if (action === "SEND_INVITE") {
      const accessCode = Math.floor(100000 + Math.random() * 900000).toString()
      await prisma.resident.update({
        where: { id: id },
        data: {
          accessCode,
          inviteStatus: "ACTIVE", // Or PENDING if they haven't logged in yet
        }
      })
      
      // TODO: In a real app, send email/SMS with the access code here.

      return NextResponse.json({ success: true, message: "Invite sent", accessCode })
    }

    if (action === "REVOKE") {
      await prisma.resident.update({
        where: { id: id },
        data: {
          accessCode: null,
          inviteStatus: "REVOKED",
          refreshToken: null, // Instantly invalidate mobile session
        }
      })
      return NextResponse.json({ success: true, message: "Access revoked" })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error: any) {
    console.error("Invite action error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
