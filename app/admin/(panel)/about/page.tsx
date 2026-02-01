import { prisma } from '@/lib/db'
import { getAdminDictionary } from '@/lib/admin-dictionary'
import { normalizeRecordStrings } from '@/lib/text-normalize'
import AboutForm from './form'

export const revalidate = 0

const defaultAbout = {
  id: 0,
  hero_title_en: 'About StudentBiz',
  hero_subtitle_en: 'Student Business Incubator',
  hero_desc_en: 'A national platform for student entrepreneurship, partnerships, and innovation.',
  hero_title_hy: 'StudentBiz Մեր Մասին',
  hero_subtitle_hy: 'Ուսանողական Բիզնես Ինկուբատոր',
  hero_desc_hy: 'Ուսանողական ձեռներեցության, գործընկերության և նորարարության ազգային հարթակ։',
  story_title_en: 'Our Story',
  story_body_en: 'StudentBiz unites students, mentors, and institutions to build real businesses and real impact.',
  story_title_hy: 'Մեր Պատմությունը',
  story_body_hy: 'StudentBiz-ը միավորում է ուսանողներին, մենթորներին և հաստատություններին՝ ստեղծելու իրական բիզնես և իրական ազդեցություն։',
  mission_title_en: 'Mission',
  mission_body_en: 'Enable students to launch sustainable ventures through practical education and ecosystem support.',
  mission_title_hy: 'Առաքելություն',
  mission_body_hy: 'Ուսանողներին օգնել ստեղծել կայուն բիզնեսներ՝ գործնական կրթության և համայնքային աջակցության միջոցով։',
  vision_title_en: 'Vision',
  vision_body_en: 'A connected ecosystem where student innovation accelerates national growth.',
  vision_title_hy: 'Տեսլական',
  vision_body_hy: 'Միավորված էկոհամակարգ, որտեղ ուսանողական նորարարությունը արագացնում է ազգային զարգացումը։',
  values_title_en: 'Core Values',
  values_title_hy: 'Հիմնական Արժեքներ',
  value_1_title_en: 'Integrity',
  value_1_body_en: 'Transparent processes and responsible leadership.',
  value_1_title_hy: 'Ամբողջականություն',
  value_1_body_hy: 'Թափանցիկ գործընթացներ և պատասխանատու առաջնորդություն։',
  value_2_title_en: 'Execution',
  value_2_body_en: 'Turning ideas into measurable results.',
  value_2_title_hy: 'Կատարում',
  value_2_body_hy: 'Գաղափարները վերածել չափելի արդյունքների։',
  value_3_title_en: 'Collaboration',
  value_3_body_en: 'Partnerships that multiply impact.',
  value_3_title_hy: 'Գործընկերություն',
  value_3_body_hy: 'Գործընկերություններ, որոնք բազմապատկում են ազդեցությունը։',
  stat_1_value: '50+',
  stat_1_label_en: 'Colleges',
  stat_1_label_hy: 'Քոլեջներ',
  stat_2_value: '120+',
  stat_2_label_en: 'Startups',
  stat_2_label_hy: 'Ստարտափներ',
  stat_3_value: '300+',
  stat_3_label_en: 'Mentors',
  stat_3_label_hy: 'Մենթորներ',
  cta_title_en: 'Partner with StudentBiz',
  cta_body_en: 'Join the ecosystem and shape the next generation of entrepreneurs.',
  cta_button_en: 'Contact Us',
  cta_title_hy: 'Դարձեք StudentBiz գործընկեր',
  cta_body_hy: 'Միացեք էկոհամակարգին և ձևավորեք նոր սերնդի ձեռներեցներին։',
  cta_button_hy: 'Կապ մեզ հետ'
}

export default async function AboutAdminPage() {
  const { dict } = await getAdminDictionary()

  const normalizedDefault = normalizeRecordStrings(defaultAbout)
  let about = normalizedDefault
  let publishedAt: string | null = null
  try {
    const draft = await prisma.aboutPage.findFirst({ where: { status: 'draft' } })
    const published = await prisma.aboutPage.findFirst({ where: { status: 'published' } })
    if (draft) {
      about = { ...normalizedDefault, ...normalizeRecordStrings(draft as Record<string, unknown>) }
    } else if (published) {
      about = { ...normalizedDefault, ...normalizeRecordStrings(published as Record<string, unknown>) }
    }
    if (published?.published_at) {
      publishedAt = new Date(published.published_at).toLocaleDateString('en-GB')
    }
  } catch {
    about = normalizedDefault
  }

  const cleanAbout = Object.fromEntries(
    Object.entries(about as Record<string, unknown>).filter(
      ([key]) => !['id', 'status', 'published_at', 'updated_at'].includes(key)
    )
  )
  const normalizedClean = normalizeRecordStrings(cleanAbout as Record<string, unknown>)

  return (
    <div className="space-y-6">
      <AboutForm initialData={JSON.parse(JSON.stringify(normalizedClean))} dict={dict} publishedAt={publishedAt} />
    </div>
  )
}
