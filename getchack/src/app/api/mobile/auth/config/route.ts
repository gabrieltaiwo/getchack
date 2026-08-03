import { NextResponse } from "next/server"
import { verifyMobileToken } from "@/lib/jwt"

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const decoded = await verifyMobileToken(token)

    if (
      !decoded ||
      !decoded.sub ||
      (decoded.role !== "RESIDENT" &&
        decoded.role !== "GUARD" &&
        decoded.role !== "SECURITY_GUARD")
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const key = process.env.PASS_CRYPTO_KEY || "vispass_super_secret_key_32chars"
    const iv = process.env.PASS_CRYPTO_IV || "vispass_initvect"

    return NextResponse.json({ key, iv })
  } catch (error: any) {
    console.error("Config fetch error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
