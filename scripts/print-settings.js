;(async () => {
  const { PrismaClient } = await import('@prisma/client')
  const prisma = new PrismaClient()
  try {
    const s = await prisma.homeSettings.findFirst()
    console.log('HOME_SETTINGS:', JSON.stringify(s, null, 2))
  } catch (e) {
    console.error('Error:', e)
  } finally {
    await prisma.$disconnect()
  }
})().catch((error) => console.error('Error:', error))
