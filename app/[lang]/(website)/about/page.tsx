import Link from 'next/link'
import { prisma } from '@/lib/db'
import { getDictionary } from '@/lib/dictionary'
import { normalizeRecordStrings } from '@/lib/text-normalize'
import type { Locale } from '@/i18n-config'
import type { Metadata } from 'next'
import { getBaseUrl } from '@/lib/seo'
import DbDownPage from '@/components/DbDownPage'
import { safeDbCall } from '@/lib/db-safe'

export const revalidate = 10

export async function generateMetadata({
  params
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const baseUrl = getBaseUrl()
  const isHy = lang === 'hy'
  const title = isHy ? 'Մեր մասին | StudentBiz' : 'About | StudentBiz'
  const description = isHy
    ? 'Բացահայտեք StudentBiz-ի առաքելությունը, պատմությունը և արժեքները։'
    : 'Learn about StudentBiz mission, story, and values.'
  const canonical = `${baseUrl}/${lang}/about`

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/about`,
        hy: `${baseUrl}/hy/about`
      }
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'StudentBiz',
      locale: isHy ? 'hy_AM' : 'en_US',
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description
    }
  }
}

const fallbackAbout = {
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

export default async function AboutPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  await getDictionary(lang)

  const normalizedFallback = normalizeRecordStrings(fallbackAbout)
  let about = normalizedFallback
  const publishedResult = await safeDbCall(
    () => prisma.aboutPage.findFirst({ where: { status: 'published' } }),
    null,
    2000
  )
  const draftResult = await safeDbCall(
    () => prisma.aboutPage.findFirst({ where: { status: 'draft' } }),
    null,
    2000
  )
  if (publishedResult.dbDown || draftResult.dbDown) {
    return <DbDownPage lang={lang} />
  }
  const published = publishedResult.data
  const draft = draftResult.data
  if (published) about = { ...normalizedFallback, ...normalizeRecordStrings(published as Record<string, unknown>) }
  else if (draft) about = { ...normalizedFallback, ...normalizeRecordStrings(draft as Record<string, unknown>) }

  const heroTitle = lang === 'hy' ? about.hero_title_hy : about.hero_title_en
  const heroSubtitle = lang === 'hy' ? about.hero_subtitle_hy : about.hero_subtitle_en
  const heroDesc = lang === 'hy' ? about.hero_desc_hy : about.hero_desc_en

  const storyTitle = lang === 'hy' ? about.story_title_hy : about.story_title_en
  const storyBody = lang === 'hy' ? about.story_body_hy : about.story_body_en

  const missionTitle = lang === 'hy' ? about.mission_title_hy : about.mission_title_en
  const missionBody = lang === 'hy' ? about.mission_body_hy : about.mission_body_en

  const visionTitle = lang === 'hy' ? about.vision_title_hy : about.vision_title_en
  const visionBody = lang === 'hy' ? about.vision_body_hy : about.vision_body_en

  const valuesTitle = lang === 'hy' ? about.values_title_hy : about.values_title_en
  const valueCards = [
    {
      title: lang === 'hy' ? about.value_1_title_hy : about.value_1_title_en,
      body: lang === 'hy' ? about.value_1_body_hy : about.value_1_body_en
    },
    {
      title: lang === 'hy' ? about.value_2_title_hy : about.value_2_title_en,
      body: lang === 'hy' ? about.value_2_body_hy : about.value_2_body_en
    },
    {
      title: lang === 'hy' ? about.value_3_title_hy : about.value_3_title_en,
      body: lang === 'hy' ? about.value_3_body_hy : about.value_3_body_en
    }
  ]

  const stats = [
    {
      value: about.stat_1_value,
      label: lang === 'hy' ? about.stat_1_label_hy : about.stat_1_label_en
    },
    {
      value: about.stat_2_value,
      label: lang === 'hy' ? about.stat_2_label_hy : about.stat_2_label_en
    },
    {
      value: about.stat_3_value,
      label: lang === 'hy' ? about.stat_3_label_hy : about.stat_3_label_en
    }
  ]

  const ctaTitle = lang === 'hy' ? about.cta_title_hy : about.cta_title_en
  const ctaBody = lang === 'hy' ? about.cta_body_hy : about.cta_body_en
  const ctaButton = lang === 'hy' ? about.cta_button_hy : about.cta_button_en

  return (
    <div className="min-h-screen bg-white">
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white pt-24 sm:pt-28 pb-16 sm:pb-20 border-b border-slate-100">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-72 h-72 bg-[#253894]/10 rounded-full blur-[120px]" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#63A900]/10 rounded-full blur-[140px]" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs font-black uppercase tracking-[0.4em] text-[#63A900]">{heroSubtitle}</p>
          <h1 className="text-4xl md:text-6xl font-black text-[#0f172a] leading-tight">{heroTitle}</h1>
          <div className="rich-content text-slate-600 text-lg md:text-xl max-w-3xl mx-auto" dangerouslySetInnerHTML={{ __html: heroDesc }} />
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href={`/${lang}/apply`}
              className="px-6 py-3 rounded-full bg-[#253894] text-white font-black uppercase tracking-[0.2em] text-xs hover:bg-[#1a2b7a] transition"
            >
              {ctaButton}
            </Link>
            <Link
              href={`/${lang}/news`}
              className="px-6 py-3 rounded-full border border-slate-200 text-slate-700 font-black uppercase tracking-[0.2em] text-xs hover:border-slate-300 transition"
            >
              Newsroom
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-100 bg-white shadow-sm p-6 text-center">
            <div className="text-3xl font-black text-[#253894]">{stat.value}</div>
            <div className="text-xs uppercase tracking-[0.3em] text-slate-400 mt-2">{stat.label}</div>
          </div>
        ))}
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-slate-900 text-white rounded-[2.5rem] p-10 shadow-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-white/50 mb-4">{storyTitle}</p>
          <div className="rich-content text-lg leading-relaxed text-white/80" dangerouslySetInnerHTML={{ __html: storyBody }} />
        </div>
        <div className="grid gap-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
            <h3 className="text-xl font-black text-[#253894] mb-3">{missionTitle}</h3>
            <div className="rich-content text-slate-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: missionBody }} />
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
            <h3 className="text-xl font-black text-[#253894] mb-3">{visionTitle}</h3>
            <div className="rich-content text-slate-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: visionBody }} />
          </div>
        </div>
      </section>

      <section className="bg-slate-950 text-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-12">
            <h2 className="text-3xl md:text-4xl font-black">{valuesTitle}</h2>
            <span className="text-xs uppercase tracking-[0.3em] text-white/50">StudentBiz</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {valueCards.map((value) => (
              <div key={value.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-black mb-3 text-white">{value.title}</h3>
                <div className="rich-content text-sm text-white/70 leading-relaxed" dangerouslySetInnerHTML={{ __html: value.body }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="rounded-[2.5rem] bg-gradient-to-r from-[#253894] via-[#3a4ba8] to-[#253894] p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div>
            <h2 className="text-3xl font-black mb-3">{ctaTitle}</h2>
            <div className="rich-content text-white/80 max-w-2xl" dangerouslySetInnerHTML={{ __html: ctaBody }} />
          </div>
          <Link
            href={`/${lang}/apply`}
            className="px-6 py-3 rounded-full bg-white text-[#253894] font-black uppercase tracking-[0.2em] text-xs hover:bg-slate-100 transition"
          >
            {ctaButton}
          </Link>
        </div>
      </section>
    </div>
  )
}
