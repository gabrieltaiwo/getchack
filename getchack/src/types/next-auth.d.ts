import { UserRole } from "@prisma/client"
import { DefaultSession } from "next-auth"
import { JWT } from "next-auth/jwt"

declare module "next-auth" {
  interface User {
    role?: UserRole
    aggregatorId?: string | null
    estateId?: string | null
  }

  interface Session {
    user: {
      role?: UserRole
      aggregatorId?: string | null
      estateId?: string | null
    } & DefaultSession["user"]
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole
    aggregatorId?: string | null
    estateId?: string | null
  }
}
