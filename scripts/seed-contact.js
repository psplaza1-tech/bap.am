const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

const contactData = {
  hero_title_en: 'Contact StudentBiz',
  hero_subtitle_en: 'Student Business Incubator',
  hero_desc_en: '<p>Reach our team for partnerships, student programs, and ecosystem support.</p>',
  hero_title_hy: 'Կապ StudentBiz-ի հետ',
  hero_subtitle_hy: 'Ուսանողական բիզնես ինկուբատոր',
  hero_desc_hy: '<p>Կապ հաստատեք մեր թիմի հետ՝ գործընկերության, ծրագրերի և էկոհամակարգային աջակցության համար։</p>',
  contact_title_en: 'Contact Information',
  contact_desc_en: '<p>We respond to inquiries within 1-2 business days.</p>',
  contact_title_hy: 'Կոնտակտային տվյալներ',
  contact_desc_hy: '<p>Մենք պատասխան տալիս ենք 1-2 աշխատանքային օրվա ընթացքում։</p>',
  address_en: '<p>12 Marshal Baghramyan Ave, Yerevan, Armenia</p>',
  address_hy: '<p>Բաղրամյան պողոտա 12, Երևան, Հայաստան</p>',
  hours_title_en: 'Office Hours',
  hours_desc_en: '<p>Mon–Fri, 09:00–18:00</p>',
  hours_title_hy: 'Աշխատանքային ժամեր',
  hours_desc_hy: '<p>Երկ–Ուրբ, 09:00–18:00</p>',
  phone_primary: '+374 10 000 000',
  phone_secondary: '+374 60 000 000',
  email_primary: 'info@studentbiz.am',
  email_secondary: 'partnerships@studentbiz.am',
  map_embed_url: '',
  cta_title_en: 'Start a partnership',
  cta_body_en: '<p>Tell us about your goals and we will connect you with the right team.</p>',
  cta_button_en: 'Apply Now',
  cta_title_hy: 'Սկսել համագործակցություն',
  cta_body_hy: '<p>Պատմեք ձեր նպատակների մասին, և մենք կապ կհաստատենք ճիշտ թիմի հետ։</p>',
  cta_button_hy: 'Դիմել հիմա'
}

async function upsertContact(status) {
  const base = { ...contactData, status }
  if (status === 'published') {
    return prisma.contactPage.upsert({
      where: { status },
      create: { ...base, published_at: new Date() },
      update: { ...contactData, published_at: new Date() }
    })
  }
  return prisma.contactPage.upsert({
    where: { status },
    create: base,
    update: contactData
  })
}

async function run() {
  await upsertContact('draft')
  await upsertContact('published')
  console.log('Contact page seeded (draft + published)')
}

run()
  .catch((error) => {
    console.error('Seed Contact failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
