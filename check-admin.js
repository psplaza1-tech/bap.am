async function main() {
  const { PrismaClient } = await import('@prisma/client')
  const prisma = new PrismaClient()

  try {
    const admins = await prisma.admin.findMany()
    console.log('Admins in database:')
    console.log(JSON.stringify(admins, null, 2))

    if (admins.length === 0) {
      console.log('\n❌ No admins found. You need to create one first.')
    }
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => console.error('Error:', error))
