-- Create Table SecurityGuard
CREATE TABLE "SecurityGuard" (
    "id" TEXT NOT NULL,
    "estateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "securityId" TEXT NOT NULL,
    "gateCode" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "refreshToken" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SecurityGuard_pkey" PRIMARY KEY ("id")
);

-- AlterTable Resident
ALTER TABLE "Resident" ADD COLUMN "accessCode" TEXT,
ADD COLUMN "fcmToken" TEXT,
ADD COLUMN "inviteStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN "refreshToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "SecurityGuard_securityId_key" ON "SecurityGuard"("securityId");

-- AddForeignKey
ALTER TABLE "SecurityGuard" ADD CONSTRAINT "SecurityGuard_estateId_fkey" FOREIGN KEY ("estateId") REFERENCES "Estate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
