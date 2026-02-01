async function seedContent() {
  const { PrismaClient } = await import('@prisma/client')
  const prisma = new PrismaClient()

  try {
    console.log('🌱 Seeding database with content...')

    // Update or create home settings
    await prisma.homeSettings.upsert({
      where: { id: 1 },
      update: {
        hero_title_en: 'Build Your',
        hero_subtitle_en: 'Future Business',
        hero_desc_en: "Join Armenia's largest student business community. Get funding, mentorship, and grow your startup with our ecosystem.",
        hero_title_hy: 'Ստեղծիր քո',
        hero_subtitle_hy: 'Ապագա Բիզնեսը',
        hero_desc_hy: 'Միացեք Հայաստանի ամենամեծ ուսանողական բիզնես համայնքին: Ստացեք ֆինանսավորում, մենթորների աջակցություն և զարգացրեք ձեր ստարտափը:',
        stat_1_value: '50+',
        stat_1_label_en: 'Partner Colleges',
        stat_1_label_hy: 'Գործընկեր Կոլեջներ',
        stat_2_value: '1000+',
        stat_2_label_en: 'Active Members',
        stat_2_label_hy: 'Ակտիվ անդամներ',
        stat_3_value: '200+',
        stat_3_label_en: 'Startups Launched',
        stat_3_label_hy: 'Գործարկված Ստարտափներ',
      },
      create: {
        hero_title_en: 'Build Your',
        hero_subtitle_en: 'Future Business',
        hero_desc_en: "Join Armenia's largest student business community. Get funding, mentorship, and grow your startup with our ecosystem.",
        hero_title_hy: 'Ստեղծիր քո',
        hero_subtitle_hy: 'Ապագա Բիզնեսը',
        hero_desc_hy: 'Միացեք Հայաստանի ամենամեծ ուսանողական բիզնես համայնքին: Ստացեք ֆինանսավորում, մենթորների աջակցություն և զարգացրեք ձեր ստարտափը:',
        stat_1_value: '50+',
        stat_1_label_en: 'Partner Colleges',
        stat_1_label_hy: 'Գործընկեր Կոլեջներ',
        stat_2_value: '1000+',
        stat_2_label_en: 'Active Members',
        stat_2_label_hy: 'Ակտիվ անդամներ',
        stat_3_value: '200+',
        stat_3_label_en: 'Startups Launched',
        stat_3_label_hy: 'Գործարկված Ստարտափներ',
        slider_images: JSON.stringify([
          { url: '/uploads/slider/slider1.jpg' },
          { url: '/uploads/slider/slider2.jpg' }
        ])
      }
    })

    console.log('✅ HomeSettings created/updated')

    // Add sample events
    const now = new Date()
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    await prisma.event.createMany({
      data: [
        {
          title: 'Startup Networking Event',
          event_date: nextWeek,
          type: 'event'
        },
        {
          title: 'Pitch Competition',
          event_date: nextMonth,
          type: 'event'
        },
        {
          title: 'Mentorship Workshop',
          event_date: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
          type: 'event'
        }
      ],
      skipDuplicates: true
    })

    console.log('✅ Events created')

    // Add sample news
    await prisma.news.createMany({
      data: [
        {
          title_en: 'StudentBiz Launches New Mentorship Program',
          title_hy: 'StudentBiz-ը գործարկել է նոր մենթորշիպի ծրագիր',
          content_en: 'We are excited to announce the launch of our comprehensive mentorship program, connecting young entrepreneurs with industry experts.',
          content_hy: 'Մենք ուրախ ենք ներկայացնել մեր համակողմանի մենթորշիպի ծրագիրը, որը միացնում է երիտասար ձեռնարկատերերին արդյունաբերության մասնագետների հետ:',
          image_url: JSON.stringify({ url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800' }),
          publish_date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
          category: 'general'
        },
        {
          title_en: 'Top 5 Student Startups to Watch in 2026',
          title_hy: '2026-ի ամենաշատ ակնկալվող 5 ուսանողական ստարտափներ',
          content_en: 'This year has brought some incredible innovations from our student entrepreneurs. Here are the top 5 startups that are changing the game.',
          content_hy: 'Այս տարին մեր ուսանողական ձեռնարկատերերից բերել է հիացմունքի արժանի նորամուծություններ: Ահա 5 հումկից ստարտափներ, որոնք փոխում են խաղի կանոնները:',
          image_url: JSON.stringify({ url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800' }),
          publish_date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          category: 'business'
        },
        {
          title_en: 'Tech Innovations in Student Business',
          title_hy: 'Տեխնոլոգիական նորամուծություններ ուսանողական բիզնեսում',
          content_en: 'Discover how technology is transforming the landscape of student entrepreneurship in Armenia.',
          content_hy: 'Տեղեկացեք, թե ինչպես տեխնոլոգիան փոխակերպում է Հայաստանում ուսանողական ձեռնարկատիրության լանդշաֆտը:',
          image_url: JSON.stringify({ url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800' }),
          publish_date: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
          category: 'tech'
        }
      ],
      skipDuplicates: true
    })

    console.log('✅ News created')
    console.log('🎉 Seeding completed!')
  } catch (error) {
    console.error('❌ Error seeding data:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

seedContent().catch((error) => {
  console.error('❌ Error seeding data:', error)
  process.exit(1)
})
