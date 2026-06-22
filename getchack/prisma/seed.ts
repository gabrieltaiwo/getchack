import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'

dotenv.config()

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Starting seed...')

  const adminEmail = 'admin@esmpro.com'
  const hashedPassword = await bcrypt.hash('Password123!', 10)

  const admin = await prisma.manager.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      firstName: 'Platform',
      lastName: 'Admin',
      passwordHash: hashedPassword,
      role: 'SUPER_ADMIN',
    },
  })

  console.log(`✅ Super Admin ensured: ${admin.email}`)
  console.log('🌱 Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
