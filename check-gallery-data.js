(async () => {
  const { PrismaClient } = await import('@prisma/client')
  const prisma = new PrismaClient()

  try {
    const galleries = await prisma.gallery.findMany({ take: 5 })
    console.log('Gallery Data:')
    galleries.forEach((g, i) => {
      console.log(`\n--- Album ${i + 1}: ${g.caption} ---`)
      console.log('media_url:', g.media_url)
      console.log('type:', g.type)
    })
  } catch (e) {
    console.error('Error:', e.message)
  } finally {
    await prisma.$disconnect()
  }
})().catch((error) => console.error('Error:', error))
