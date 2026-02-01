const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

const aboutData = {
  hero_title_en: 'About StudentBiz',
  hero_subtitle_en: 'Student Business Incubator',
  hero_desc_en: '<p>A national platform for student entrepreneurship, partnerships, and innovation.</p>',
  hero_title_hy: 'StudentBiz-ի մասին',
  hero_subtitle_hy: 'Ուսանողական բիզնես ինկուբատոր',
  hero_desc_hy: '<p>Ազգային հարթակ՝ ուսանողական ձեռներեցության, գործընկերությունների և նորարարության համար։</p>',
  story_title_en: 'Our Story',
  story_body_en: '<p>StudentBiz unites students, mentors, and institutions to build real businesses and real impact.</p>',
  story_title_hy: 'Մեր պատմությունը',
  story_body_hy: '<p>StudentBiz-ը միավորում է ուսանողներին, մենթորներին և հաստատություններին՝ կառուցելու իրական բիզնեսներ և իրական ազդեցություն։</p>',
  mission_title_en: 'Mission',
  mission_body_en: '<p>Enable students to launch sustainable ventures through practical education and ecosystem support.</p>',
  mission_title_hy: 'Առաքելություն',
  mission_body_hy: '<p>Նպաստել ուսանողներին՝ կայուն նախաձեռնություններ սկսելու գործնական կրթության և էկոհամակարգային աջակցության միջոցով։</p>',
  vision_title_en: 'Vision',
  vision_body_en: '<p>A connected ecosystem where student innovation accelerates national growth.</p>',
  vision_title_hy: 'Տեսլական',
  vision_body_hy: '<p>Կապված էկոհամակարգ, որտեղ ուսանողական նորարարությունը արագացնում է ազգային աճը։</p>',
  values_title_en: 'Core Values',
  values_title_hy: 'Հիմնական արժեքներ',
  value_1_title_en: 'Integrity',
  value_1_body_en: '<p>Transparent processes and responsible leadership.</p>',
  value_1_title_hy: 'Ամբողջականություն',
  value_1_body_hy: '<p>Թափանցիկ գործընթացներ և պատասխանատու առաջնորդություն։</p>',
  value_2_title_en: 'Execution',
  value_2_body_en: '<p>Turning ideas into measurable results.</p>',
  value_2_title_hy: 'Իրագործում',
  value_2_body_hy: '<p>Գաղափարները վերածել չափելի արդյունքների։</p>',
  value_3_title_en: 'Collaboration',
  value_3_body_en: '<p>Partnerships that multiply impact.</p>',
  value_3_title_hy: 'Համագործակցություն',
  value_3_body_hy: '<p>Գործընկերություններ, որոնք բազմապատկում են ազդեցությունը։</p>',
  stat_1_value: '50+',
  stat_1_label_en: 'Colleges',
  stat_1_label_hy: 'Քոլեջներ',
  stat_2_value: '120+',
  stat_2_label_en: 'Startups',
  stat_2_label_hy: 'Սթարթափներ',
  stat_3_value: '300+',
  stat_3_label_en: 'Mentors',
  stat_3_label_hy: 'Մենթորներ',
  cta_title_en: 'Partner with StudentBiz',
  cta_body_en: '<p>Join the ecosystem and shape the next generation of entrepreneurs.</p>',
  cta_button_en: 'Contact Us',
  cta_title_hy: 'Դարձիր StudentBiz-ի գործընկեր',
  cta_body_hy: '<p>Միացեք էկոհամակարգին և ձևավորեք ձեռներեցների հաջորդ սերունդը։</p>',
  cta_button_hy: 'Կապ մեզ հետ'
}

async function upsertAbout(status) {
  const base = { ...aboutData, status }
  if (status === 'published') {
    return prisma.aboutPage.upsert({
      where: { status },
      create: { ...base, published_at: new Date() },
      update: { ...aboutData, published_at: new Date() }
    })
  }
  return prisma.aboutPage.upsert({
    where: { status },
    create: base,
    update: aboutData
  })
}

async function run() {
  await upsertAbout('draft')
  await upsertAbout('published')
  console.log('About page seeded (draft + published)')
}

run()
  .catch((error) => {
    console.error('Seed About failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
