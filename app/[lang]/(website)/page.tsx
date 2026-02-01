import HomeClient from '@/components/HomeClient'
import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/i18n-config'
import type { Event, News, Gallery, HomeSettings } from '@/components/home/types'
import { getHomeSettingsCached, getLatestGalleryCached, getLatestNewsCached, getSiteConfigCached, getUpcomingEventsCached } from '@/lib/cached-queries'
import { getBaseUrl } from '@/lib/seo'
import DbDownPage from '@/components/DbDownPage'
import { safeDbCall } from '@/lib/db-safe'

// Отключаем кеширование
export const revalidate = 10

const normalizeSliderImages = (value: unknown): string | string[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string')
  }
  if (typeof value === 'string') return value
  return []
}

const normalizeImageUrl = (value: string): string | null => {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('http')) return trimmed
  if (trimmed.startsWith('/')) return trimmed
  return `/${trimmed.replace(/^\/+/, '')}`
}

const parseImageUrl = (raw: unknown): string => {
  const fallback = 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800'

  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === 'string') {
            const normalized = normalizeImageUrl(item)
            if (normalized) return normalized
          } else if (typeof item === 'object' && item !== null && 'url' in item) {
            const url = (item as { url: string }).url
            if (typeof url === 'string') {
              const normalized = normalizeImageUrl(url)
              if (normalized) return normalized
            }
          }
        }
      } else if (typeof parsed === 'object' && parsed !== null && 'url' in parsed) {
        const url = (parsed as { url: string }).url
        if (typeof url === 'string') {
          const normalized = normalizeImageUrl(url)
          if (normalized) return normalized
        }
      }
    } catch {
      const normalized = normalizeImageUrl(raw)
      if (normalized) return normalized
    }
  } else if (typeof raw === 'object' && raw !== null && 'url' in raw) {
    const url = (raw as { url: string }).url
    if (typeof url === 'string') {
      const normalized = normalizeImageUrl(url)
      if (normalized) return normalized
    }
  } else if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string') {
        const normalized = normalizeImageUrl(item)
        if (normalized) return normalized
      }
    }
  }

  return fallback
}

export default async function Home({
  params
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params

  const dictResult = await safeDbCall(
    () => getDictionary(lang as Locale),
    await getDictionary(lang as Locale),
    2000
  )
  const eventsResult = await safeDbCall(() => getUpcomingEventsCached(), [], 2000)
  const newsResult = await safeDbCall(() => getLatestNewsCached(), [], 2000)
  const galleryResult = await safeDbCall(() => getLatestGalleryCached(), [], 2000)
  const settingsResult = await safeDbCall(() => getHomeSettingsCached(), null, 2000)
  const configResult = await safeDbCall(() => getSiteConfigCached(), null, 2000)

  const dict = dictResult.data
  const events = eventsResult.data
  const news = newsResult.data
  const gallery = galleryResult.data
  const settings = settingsResult.data
  const config = configResult.data
  const dbDown = eventsResult.dbDown || newsResult.dbDown || galleryResult.dbDown || settingsResult.dbDown || configResult.dbDown

  if (dbDown) {
    return <DbDownPage lang={lang} />
  }

  const normalizeLogoUrls = (value: unknown, fallback?: string | null) => {
    if (Array.isArray(value)) {
      return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, 3)
    }
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value)
        if (Array.isArray(parsed)) {
          return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, 3)
        }
      } catch {
        return value.trim().length > 0 ? [value.trim()] : []
      }
    }
    return fallback ? [fallback] : []
  }
  const logoUrls = normalizeLogoUrls(config?.logo_urls, config?.logo_url || null)

  const initialEvents: Event[] = events.map((event) => ({
    id: event.id,
    title: event.title,
    event_date: event.event_date instanceof Date
      ? event.event_date.toISOString()
      : new Date(event.event_date as unknown as string).toISOString(),
    type: event.type
  }))

  const initialNews: News[] = news.map((item) => ({
    id: item.id,
    title_en: item.title_en,
    title_hy: item.title_hy,
    image_url: parseImageUrl(item.image_url),
    content_en: item.content_en,
    content_hy: item.content_hy,
    publish_date: item.publish_date instanceof Date
      ? item.publish_date.toISOString()
      : new Date(item.publish_date as unknown as string).toISOString()
  }))

  const initialGallery: Gallery[] = gallery.map((item) => ({
    id: item.id,
    type: item.type,
    media_url: item.media_url,
    caption: item.caption
  }))

  const settingsData: HomeSettings | null = settings
      ? {
        id: settings.id,
        hero_title_en: settings.hero_title_en,
        hero_subtitle_en: settings.hero_subtitle_en,
        hero_desc_en: settings.hero_desc_en,
        hero_badge_en: settings.hero_badge_en,
        hero_cta_primary_label_en: settings.hero_cta_primary_label_en,
        hero_cta_primary_href: settings.hero_cta_primary_href,
        hero_cta_secondary_label_en: settings.hero_cta_secondary_label_en,
        hero_cta_secondary_href: settings.hero_cta_secondary_href,
        hero_card_title_en: settings.hero_card_title_en,
        hero_card_subtitle_en: settings.hero_card_subtitle_en,
        hero_card_title_hy: settings.hero_card_title_hy,
        hero_card_subtitle_hy: settings.hero_card_subtitle_hy,
        hero_card_logo_url: settings.hero_card_logo_url,
        hero_title_hy: settings.hero_title_hy,
        hero_subtitle_hy: settings.hero_subtitle_hy,
        hero_desc_hy: settings.hero_desc_hy,
        hero_badge_hy: settings.hero_badge_hy,
        hero_cta_primary_label_hy: settings.hero_cta_primary_label_hy,
        hero_cta_secondary_label_hy: settings.hero_cta_secondary_label_hy,
        stat_1_value: settings.stat_1_value,
        stat_1_label_en: settings.stat_1_label_en,
        stat_1_label_hy: settings.stat_1_label_hy,
        stat_2_value: settings.stat_2_value,
        stat_2_label_en: settings.stat_2_label_en,
        stat_2_label_hy: settings.stat_2_label_hy,
        stat_3_value: settings.stat_3_value,
        stat_3_label_en: settings.stat_3_label_en,
        stat_3_label_hy: settings.stat_3_label_hy,
        slider_images: normalizeSliderImages(settings.slider_images),
        updated_at: settings.updated_at
      }
    : null

  const fallbackSettings: HomeSettings = {
    hero_title_en: 'Build Your',
    hero_subtitle_en: 'Future Business',
    hero_desc_en: 'Join Armenia\'s largest student business community.',
    hero_badge_en: 'StudentBiz Ecosystem',
    hero_cta_primary_label_en: 'Apply Now',
    hero_cta_primary_href: '/{lang}/apply',
    hero_cta_secondary_label_en: 'Explore Events',
    hero_cta_secondary_href: '/{lang}#calendar',
    hero_card_title_en: 'StudentBiz',
    hero_card_subtitle_en: 'Your Success Platform',
    hero_card_title_hy: 'StudentBiz',
    hero_card_subtitle_hy: 'Քո հաջողության հարթակը',
    hero_card_logo_url: '',
    hero_title_hy: 'Ստեղծիր քո',
    hero_subtitle_hy: 'Ապագա Բիզնեսը',
    hero_desc_hy: 'Միացեք Հայաստանի ամենամեծ ուսանողական բիզնես համայնքին։ Ստացեք ֆինանսավորում, մենթորների աջակցություն և զարգացրեք ձեր ստարտափը։',
    hero_badge_hy: 'StudentBiz Էկոհամակարգ',
    hero_cta_primary_label_hy: 'Դիմել հիմա',
    hero_cta_secondary_label_hy: 'Դիտել միջոցառումները',
    stat_1_value: '50+',
    stat_1_label_en: 'Colleges',
    stat_1_label_hy: 'Քոլեջներ',
    stat_2_value: '1000+',
    stat_2_label_en: 'Startups',
    stat_2_label_hy: 'Սթարթափներ',
    stat_3_value: '200+',
    stat_3_label_en: 'Opportunities',
    stat_3_label_hy: 'Հնարավորություններ',
    slider_images: []
  }

  const footerConfig = (() => {
    const raw = config?.footer_config
    if (!raw) return null
    if (typeof raw === 'string') {
      try {
        return JSON.parse(raw)
      } catch {
        return null
      }
    }
    return raw
  })()

  return (
    <>
      <HomeClient
        initialEvents={initialEvents}
        initialNews={initialNews}
        initialGallery={initialGallery}
        dict={dict}
        lang={lang}
        settings={settingsData || fallbackSettings}
        logoUrls={logoUrls}
        footerConfig={footerConfig}
        contactEmail={config?.contact_email || null}
        socialLinks={(config?.social_links as { facebook?: string; instagram?: string; linkedin?: string }) || null}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'StudentBiz',
            url: `${getBaseUrl()}/${lang}`,
            logo: logoUrls?.[0] ? `${getBaseUrl()}${logoUrls[0]}` : undefined,
            sameAs: [
              (config?.social_links as { facebook?: string })?.facebook,
              (config?.social_links as { instagram?: string })?.instagram,
              (config?.social_links as { linkedin?: string })?.linkedin
            ].filter(Boolean)
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'StudentBiz',
            url: `${getBaseUrl()}/${lang}`,
            inLanguage: lang === 'hy' ? 'hy' : 'en'
          })
        }}
      />
    </>
  )
}
