import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function clearExpiredItems() {
  console.log("⏳ Starting cleanup of expired records...")
  try {
    const now = new Date()

    // Delete expired video records
    const result = await prisma.video.deleteMany({
      where: {
        expiresAt: {
          lt: now,
        },
      },
    })

    console.log(`✅ Cleanup complete. Removed ${result.count} expired video records.`)
  } catch (error) {
    console.error("❌ Error running expiration script:", error)
  } finally {
    await prisma.$disconnect()
  }
}

clearExpiredItems()