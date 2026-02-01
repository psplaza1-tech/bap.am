async function seedGallery() {
  const { PrismaClient } = await import('@prisma/client')
  const prisma = new PrismaClient()

  try {
    console.log('🌱 Adding gallery content...')

    // Add gallery images
    await prisma.gallery.createMany({
      data: [
        {
          type: 'photo',
          media_url: JSON.stringify({
            url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200'
          }),
          caption: 'Startup Pitch Event 2024'
        },
        {
          type: 'photo',
          media_url: JSON.stringify({
            url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200'
          }),
          caption: 'Networking Session'
        },
        {
          type: 'photo',
          media_url: JSON.stringify({
            url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200'
          }),
          caption: 'Team Building Activity'
        },
        {
          type: 'photo',
          media_url: JSON.stringify({
            url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200'
          }),
          caption: 'Awards Ceremony'
        }
      ],
      skipDuplicates: true
    })

    console.log('✅ Gallery content added')
    console.log('🎉 All seeding completed!')
  } catch (error) {
    console.error('❌ Error seeding gallery:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

seedGallery().catch((error) => {
  console.error('❌ Error seeding gallery:', error)
  process.exit(1)
})
