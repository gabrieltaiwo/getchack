import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'

dotenv.config()

const connectionString = process.env.DATABASE_URL!
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const hashedPassword = await bcrypt.hash('Password123!', 10)
  
  // 1. Ensure aggregator
  const agg = await prisma.aggregator.upsert({
    where: { email: 'aggregator@esmpro.com' },
    update: {},
    create: { name: 'Test Aggregator', email: 'aggregator@esmpro.com' }
  })
  
  // 2. Ensure estate
  const estate = await prisma.estate.findFirst({ where: { aggregatorId: agg.id } })
  const eId = estate ? estate.id : (await prisma.estate.create({ data: { name: 'Test Estate', address: '123 Test St', aggregatorId: agg.id } })).id

  // 3. Create Manager
  const manager = await prisma.manager.upsert({
    where: { email: 'manager@esmpro.com' },
    update: { passwordHash: hashedPassword },
    create: {
      email: 'manager@esmpro.com',
      firstName: 'Estate',
      lastName: 'Manager',
      passwordHash: hashedPassword,
      role: 'ESTATE_MANAGER',
      estateId: eId,
      aggregatorId: agg.id
    }
  })

  const admin = await prisma.manager.upsert({
    where: { email: 'admin@esmpro.com' },
    update: { passwordHash: hashedPassword },
    create: {
      email: 'admin@esmpro.com',
      firstName: 'Platform',
      lastName: 'Admin',
      passwordHash: hashedPassword,
      role: 'SUPER_ADMIN',
    }
  })

  console.log("Credentials Reset!")
  console.log("Manager (Portal): manager@esmpro.com / Password123!")
  console.log("Admin (Admin Portal): admin@esmpro.com / Password123!")
}
main().finally(() => process.exit(0))
