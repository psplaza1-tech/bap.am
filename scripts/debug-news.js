async function main() {
  const { PrismaClient } = await import('@prisma/client')
  const prisma = new PrismaClient()

  try {
    const news = await prisma.news.findFirst()
    console.log('NEWS ITEM IMAGE_URL RAW:')
    console.log(JSON.stringify(news?.image_url, null, 2))
    console.log('\nTYPE:', typeof news?.image_url)
    console.log('\nIS STRING:', typeof news?.image_url === 'string')
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((err) => console.error(err))
