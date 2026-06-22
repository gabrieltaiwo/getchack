import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const session = await auth()
    if (!session || !session.user?.estateId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const announcements = await prisma.announcement.findMany({
      where: { estateId: session.user.estateId },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(announcements)
  } catch (error: any) {
    console.error("Fetch announcements error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session || !session.user?.estateId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const { title, body, priority } = await req.json()

    if (!title || !body) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        body,
        priority: priority || "NORMAL",
        estateId: session.user.estateId
      }
    })

    // Simulate Push Notification Broadcast
    const residentsWithTokens = await prisma.resident.findMany({
      where: { 
        estateId: session.user.estateId,
        fcmToken: { not: null }
      },
      select: { fcmToken: true, id: true, firstName: true }
    })

    if (residentsWithTokens.length > 0) {
      const tokens = residentsWithTokens.map(r => r.fcmToken)
      console.log(`[SIMULATED PUSH NOTIFICATION]`)
      console.log(`Payload: TITLE: ${title} | PRIORITY: ${priority}`)
      console.log(`Body: ${body}`)
      console.log(`Sending to ${tokens.length} devices:`, tokens)
      // NOTE: Replace this console.log with firebaseAdmin.messaging().sendMulticast(...) when real FCM is setup.
    } else {
      console.log(`[SIMULATED PUSH NOTIFICATION] No registered device tokens found for estate ${session.user.estateId}.`)
    }

    return NextResponse.json(announcement, { status: 201 })
  } catch (error: any) {
    console.error("Create announcement error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
