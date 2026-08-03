import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { AsyncLocalStorage } from 'async_hooks'

export const tenantStorage = new AsyncLocalStorage<{ tenantId: string }>()

export function withTenant<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {
  return tenantStorage.run({ tenantId }, fn)
}

const prismaClientSingleton = () => {
  const connectionString = process.env.DATABASE_URL
  const pool = new Pool({ connectionString })
  const adapter = new PrismaPg(pool)
  
  return new PrismaClient({
    adapter,
    log: ['error', 'warn'],
  })
}

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const basePrisma = globalThis.prismaGlobal ?? prismaClientSingleton()

const prisma = basePrisma.$extends({
  query: {
    $allModels: {
      async $allOperations({ args, query }) {
        const store = tenantStorage.getStore()
        if (store?.tenantId) {
          // Use transaction to set connection-level session config safely
          const [, result] = await basePrisma.$transaction([
            basePrisma.$executeRaw`SELECT set_config('app.current_tenant_id', ${store.tenantId}, true)`,
            query(args),
          ])
          return result
        }
        return query(args)
      }
    }
  }
})

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = basePrisma

