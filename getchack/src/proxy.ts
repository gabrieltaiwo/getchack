import { auth } from "@/auth"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Role → their home dashboard
const ROLE_DASHBOARDS: Record<string, string> = {
  SUPER_ADMIN: "/admin/dashboard",
  AGGREGATOR_ADMIN: "/aggregator/dashboard",
  ESTATE_MANAGER: "/portal/dashboard",
}

// Protected route prefixes → the login page for that portal
const PORTAL_LOGIN: Record<string, string> = {
  "/admin": "/admin/login",
  "/aggregator": "/aggregator/login",
  "/portal": "/portal/login",
}

export default auth((req: NextRequest & { auth: any }) => {
  const { pathname } = req.nextUrl
  const session = req.auth

  // ── 1. Determine which portal this path belongs to ────────────────────────
  const portalPrefix = Object.keys(PORTAL_LOGIN).find((prefix) =>
    pathname.startsWith(prefix)
  )

  if (!portalPrefix) {
    // Not a protected route — let it through
    return NextResponse.next()
  }

  const loginPage = PORTAL_LOGIN[portalPrefix]
  const isLoginPage = pathname === loginPage

  // ── 2. Unauthenticated → redirect to the correct login page ───────────────
  if (!session?.user) {
    if (isLoginPage) return NextResponse.next() // already on login page
    const url = req.nextUrl.clone()
    url.pathname = loginPage
    return NextResponse.redirect(url)
  }

  const role = session.user.role as string

  // ── 3. Authenticated user on a login page → send to their dashboard ────────
  if (isLoginPage) {
    const url = req.nextUrl.clone()
    url.pathname = ROLE_DASHBOARDS[role] ?? "/"
    return NextResponse.redirect(url)
  }

  // ── 4. Authenticated user accessing the wrong portal → redirect ────────────
  const allowedPrefix = Object.keys(PORTAL_LOGIN).find(
    (prefix) => ROLE_DASHBOARDS[role]?.startsWith(prefix)
  )

  if (allowedPrefix && !pathname.startsWith(allowedPrefix)) {
    const url = req.nextUrl.clone()
    url.pathname = ROLE_DASHBOARDS[role] ?? "/"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
})

export const config = {
  // Run on all portal routes — exclude static files, api routes, and _next
  matcher: [
    "/admin/:path*",
    "/aggregator/:path*",
    "/portal/:path*",
  ],
}
