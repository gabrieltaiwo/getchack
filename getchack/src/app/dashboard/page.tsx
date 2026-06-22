import { auth } from "@/auth"
import { redirect } from "next/navigation"

export default async function DashboardRedirect() {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  // Smart routing based on role
  if (session.user?.role === "SUPER_ADMIN") {
    redirect("/admin/dashboard")
  }

  // All other roles (AGGREGATOR_ADMIN, ESTATE_MANAGER) go to the tenant portal
  redirect("/portal/dashboard")
}
