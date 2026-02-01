import { prisma } from '@/lib/db'
import { getDictionary } from '@/lib/dictionary'
import { normalizeRecordStrings } from '@/lib/text-normalize'
import type { Locale } from '@/i18n-config'
import Link from 'next/link'
import { Phone, Mail, MapPin, Clock, ArrowRight } from 'lucide-react'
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
  const title = isHy ? 'Կապ | StudentBiz' : 'Contact | StudentBiz'
  const description = isHy
    ? 'Կապ հաստատեք StudentBiz թիմի հետ՝ գործընկերության, ծրագրերի և աջակցման համար։'
    : 'Get in touch with the StudentBiz team for partnerships, programs, and support.'
  const canonical = `${baseUrl}/${lang}/contact`

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/contact`,
        hy: `${baseUrl}/hy/contact`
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

const fallbackContact = {
  hero_title_en: 'Contact StudentBiz',
  hero_subtitle_en: 'Student Business Incubator',
  hero_desc_en: '<p>Reach our team for partnerships, student programs, and ecosystem support.</p>',
  hero_title_hy: 'Կապ StudentBiz-ի հետ',
  hero_subtitle_hy: 'Ուսանողական բիզնես ինկուբատոր',
  hero_desc_hy: '<p>Կապվեք մեր թիմի հետ՝ գործընկերությունների, ուսանողական ծրագրերի և էկոհամակարգային աջակցության համար։</p>',
  hero_cta_primary_label_en: 'Apply Now',
  hero_cta_primary_label_hy: 'Դիմել հիմա',
  hero_cta_primary_href: '/{lang}/apply',
  hero_cta_secondary_label_en: 'Newsroom',
  hero_cta_secondary_label_hy: 'Նորություններ',
  hero_cta_secondary_href: '/{lang}/news',
  contact_title_en: 'Contact Information',
  contact_desc_en: '<p>We respond to inquiries within 1-2 business days.</p>',
  contact_title_hy: 'Կապի տվյալներ',
  contact_desc_hy: '<p>Մենք պատասխանում ենք հարցումներին 1-2 աշխատանքային օրվա ընթացքում։</p>',
  label_phone_en: 'Phone',
  label_phone_hy: 'Հեռախոս',
  label_email_en: 'Email',
  label_email_hy: 'Էլ․ փոստ',
  label_address_en: 'Address',
  label_address_hy: 'Հասցե',
  label_hours_en: 'Office Hours',
  label_hours_hy: 'Աշխատանքային ժամեր',
  label_map_en: 'Find us',
  label_map_hy: 'Գտնել մեզ',
  address_en: '<p>12 Marshal Baghramyan Ave, Yerevan, Armenia</p>',
  address_hy: '<p>Մարշալ Բաղրամյան պող. 12, Երևան, Հայաստան</p>',
  hours_title_en: 'Office Hours',
  hours_desc_en: '<p>Mon–Fri, 09:00–18:00</p>',
  hours_title_hy: 'Աշխատանքային ժամեր',
  hours_desc_hy: '<p>Երկ–Ուրբ, 09:00–18:00</p>',
  phone_primary: '+374 10 000 000',
  phone_secondary: '+374 60 000 000',
  email_primary: 'info@studentbiz.am',
  email_secondary: 'partnerships@studentbiz.am',
  map_embed_url: '',
  map_link_url: '',
  map_link_label_en: 'Open map',
  map_link_label_hy: 'Բացել քարտեզը',
  map_placeholder_en: 'Map placeholder',
  map_placeholder_hy: 'Քարտեզը հասանելի չէ',
  cta_title_en: 'Start a partnership',
  cta_body_en: '<p>Tell us about your goals and we will connect you with the right team.</p>',
  cta_button_en: 'Apply Now',
  cta_button_href: '/{lang}/apply',
  cta_kicker_en: 'StudentBiz',
  cta_title_hy: 'Սկսել համագործակցություն',
  cta_body_hy: '<p>Պատմեք ձեր նպատակների մասին, և մենք կապ կհաստատենք ճիշտ թիմի հետ։</p>',
  cta_button_hy: 'Դիմել հիմա',
  cta_kicker_hy: 'StudentBiz'
}


const normalizeUrl = (value: string) => {
  if (!value) return ''
  let raw = value.trim()
  if (!raw) return ''
  if (raw.includes('<iframe')) {
    const match = raw.match(/src=["']([^"']+)["']/i)
    if (match?.[1]) raw = match[1]
  }
  if (raw.startsWith('//')) raw = `https:${raw}`
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`
  try {
    const url = new URL(raw)
    if (!['http:', 'https:'].includes(url.protocol)) return ''
    return url.toString()
  } catch {
    return ''
  }
}

export default async function ContactPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const dict = await getDictionary(lang)

  const normalizedFallback = normalizeRecordStrings(fallbackContact)
  let contact = normalizedFallback
  const publishedResult = await safeDbCall(
    () => prisma.contactPage.findFirst({ where: { status: 'published' } }),
    null,
    2000
  )
  const draftResult = await safeDbCall(
    () => prisma.contactPage.findFirst({ where: { status: 'draft' } }),
    null,
    2000
  )
  if (publishedResult.dbDown || draftResult.dbDown) {
    return <DbDownPage lang={lang} />
  }
  const published = publishedResult.data
  const draft = draftResult.data
  if (published) contact = { ...normalizedFallback, ...normalizeRecordStrings(published as Record<string, unknown>) }
  else if (draft) contact = { ...normalizedFallback, ...normalizeRecordStrings(draft as Record<string, unknown>) }

  const labels = dict?.contact?.labels || {
    phone: 'Phone',
    email: 'Email',
    address: 'Address',
    hours: 'Office Hours',
    map: 'Find us'
  }

  const pick = (enKey: keyof typeof contact, hyKey: keyof typeof contact) =>
    lang === 'hy' ? (contact[hyKey] as string) : (contact[enKey] as string)

  const heroTitle = pick('hero_title_en', 'hero_title_hy')
  const heroSubtitle = pick('hero_subtitle_en', 'hero_subtitle_hy')
  const heroDesc = pick('hero_desc_en', 'hero_desc_hy')
  const heroPrimaryLabel = pick('hero_cta_primary_label_en', 'hero_cta_primary_label_hy')
  const heroSecondaryLabel = pick('hero_cta_secondary_label_en', 'hero_cta_secondary_label_hy')
  const heroPrimaryHref = (contact.hero_cta_primary_href as string) || `/${lang}/apply`
  const heroSecondaryHref = (contact.hero_cta_secondary_href as string) || `/${lang}/news`
  const contactTitle = pick('contact_title_en', 'contact_title_hy')
  const contactDesc = pick('contact_desc_en', 'contact_desc_hy')
  const address = pick('address_en', 'address_hy')
  const hoursTitle = pick('hours_title_en', 'hours_title_hy')
  const hoursDesc = pick('hours_desc_en', 'hours_desc_hy')
  const ctaTitle = pick('cta_title_en', 'cta_title_hy')
  const ctaBody = pick('cta_body_en', 'cta_body_hy')
  const ctaButton = pick('cta_button_en', 'cta_button_hy')
  const ctaKicker = pick('cta_kicker_en', 'cta_kicker_hy')
  const ctaButtonHref = (contact.cta_button_href as string) || `/${lang}/apply`
  const mapEmbedUrl = normalizeUrl(contact.map_embed_url as string)
  const mapLinkUrl = normalizeUrl(contact.map_link_url as string)
  const mapLinkLabel = pick('map_link_label_en', 'map_link_label_hy')
  const mapPlaceholder = pick('map_placeholder_en', 'map_placeholder_hy')

  const labelPhone = pick('label_phone_en', 'label_phone_hy') || labels.phone
  const labelEmail = pick('label_email_en', 'label_email_hy') || labels.email
  const labelAddress = pick('label_address_en', 'label_address_hy') || labels.address
  const labelHours = pick('label_hours_en', 'label_hours_hy') || labels.hours
  const labelMap = pick('label_map_en', 'label_map_hy') || labels.map

  const resolveHref = (href: string) => (href.includes('{lang}') ? href.replace('{lang}', lang) : href)

  const phoneItems = [contact.phone_primary, contact.phone_secondary].filter((item) => typeof item === 'string' && item.trim().length > 0)
  const emailItems = [contact.email_primary, contact.email_secondary].filter((item) => typeof item === 'string' && item.trim().length > 0)

  return (
    <div className="min-h-screen bg-white">
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white pt-28 pb-20 border-b border-slate-100">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-72 h-72 bg-[#253894]/10 rounded-full blur-[120px]" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#63A900]/10 rounded-full blur-[140px]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs font-black uppercase tracking-[0.4em] text-[#63A900]">{heroSubtitle}</p>
          <h1 className="text-4xl md:text-6xl font-black text-[#0f172a] leading-tight">{heroTitle}</h1>
          <div className="rich-content text-slate-600 text-lg md:text-xl max-w-3xl mx-auto" dangerouslySetInnerHTML={{ __html: heroDesc }} />
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href={resolveHref(heroPrimaryHref)}
              className="px-6 py-3 rounded-full bg-[#253894] text-white font-black uppercase tracking-[0.2em] text-xs hover:bg-[#1a2b7a] transition"
            >
              {heroPrimaryLabel || ctaButton}
            </Link>
            {heroSecondaryLabel && heroSecondaryHref && (
              <Link
                href={resolveHref(heroSecondaryHref)}
                className="px-6 py-3 rounded-full border border-slate-200 text-slate-700 font-black uppercase tracking-[0.2em] text-xs hover:border-slate-300 transition"
              >
                {heroSecondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10">
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200/70 bg-white/90 backdrop-blur shadow-xl/5 p-8">
            <h2 className="text-2xl font-black text-slate-900">{contactTitle}</h2>
            <div className="rich-content text-slate-600 mt-3" dangerouslySetInnerHTML={{ __html: contactDesc }} />
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200/70 p-4 bg-white shadow-sm">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400 font-black">
                  <Phone size={14} /> {labelPhone}
                </div>
                <div className="mt-3 space-y-1 text-sm font-semibold text-slate-800">
                  {phoneItems.map((item) => (
                    <a key={item} href={`tel:${item}`} className="block hover:text-[#253894] transition">
                      {item}
                    </a>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/70 p-4 bg-white shadow-sm">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400 font-black">
                  <Mail size={14} /> {labelEmail}
                </div>
                <div className="mt-3 space-y-1 text-sm font-semibold text-slate-800">
                  {emailItems.map((item) => (
                    <a key={item} href={`mailto:${item}`} className="block hover:text-[#253894] transition">
                      {item}
                    </a>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/70 p-4 bg-white shadow-sm md:col-span-2">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400 font-black">
                  <MapPin size={14} /> {labelAddress}
                </div>
                <div className="rich-content text-sm text-slate-600 mt-3" dangerouslySetInnerHTML={{ __html: address }} />
              </div>
              <div className="rounded-2xl border border-slate-200/70 p-4 bg-white shadow-sm md:col-span-2">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400 font-black">
                  <Clock size={14} /> {labelHours}
                </div>
                <h3 className="text-base font-black text-slate-900 mt-3">{hoursTitle}</h3>
                <div className="rich-content text-sm text-slate-600 mt-2" dangerouslySetInnerHTML={{ __html: hoursDesc }} />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200/70 bg-white/90 backdrop-blur shadow-xl/5 p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400 font-black">{labelMap}</p>
              <ArrowRight size={16} className="text-slate-400" />
            </div>
            <div className="mt-4 aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200/70 bg-slate-100">
              {mapEmbedUrl ? (
                <iframe
                  title="Map"
                  src={mapEmbedUrl}
                  className="w-full h-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 uppercase tracking-[0.2em] font-black">
                  {mapPlaceholder || 'Map placeholder'}
                </div>
              )}
            </div>
            {mapLinkUrl && mapLinkLabel && (
              <a
                href={mapLinkUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[#253894] hover:text-[#1a2b7a] transition"
              >
                {mapLinkLabel} <ArrowRight size={14} />
              </a>
            )}
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-[#253894] via-slate-950 to-[#63A900] text-white p-8 shadow-xl/10">
            <p className="text-xs uppercase tracking-[0.3em] text-white/50">{ctaKicker}</p>
            <h3 className="text-2xl font-black mt-3">{ctaTitle}</h3>
            <div className="rich-content text-white/80 mt-3" dangerouslySetInnerHTML={{ __html: ctaBody }} />
            <Link
              href={resolveHref(ctaButtonHref)}
              className="inline-flex items-center gap-2 mt-6 px-5 py-3 bg-white text-slate-900 rounded-full text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-100 transition"
            >
              {ctaButton} <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
