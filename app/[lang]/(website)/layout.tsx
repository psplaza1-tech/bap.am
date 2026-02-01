import Navbar from '@/components/Navbar'
import CookieConsent from '@/components/CookieConsent'
import { getDictionary } from '@/lib/dictionary'
import { Locale } from '@/i18n-config'
import { prisma } from '@/lib/db'
import { getSiteConfigCached } from '@/lib/cached-queries'
import { getBaseUrl, getLocalizedMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import DbDownPage from '@/components/DbDownPage'
import { safeDbCall } from '@/lib/db-safe'

export async function generateMetadata({
  params
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale = lang === 'hy' ? 'hy' : 'en'
  const baseUrl = getBaseUrl()
  const meta = getLocalizedMetadata(locale)
  const title = typeof meta.title === 'string' ? meta.title : 'StudentBiz'
  const description = typeof meta.description === 'string' ? meta.description : ''
  const canonical = `${baseUrl}/${locale}`

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en`,
        hy: `${baseUrl}/hy`
      }
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'StudentBiz',
      locale: locale === 'hy' ? 'hy_AM' : 'en_US',
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description
    }
  }
}

export default async function WebsiteLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }> // Используем string вместо Locale для совместимости с Next.js build
}) {
  // Ждем параметры
  const { lang } = await params
  
  // Приводим к типу Locale (мы уверены в этом благодаря middleware)
  let dict: Awaited<ReturnType<typeof getDictionary>>
  let config: Awaited<ReturnType<typeof prisma.siteConfig.findFirst>> | null = null
  const dictResult = await safeDbCall(
    () => getDictionary(lang as Locale),
    await getDictionary(lang as Locale),
    2000
  )
  dict = dictResult.data
  const configResult = await safeDbCall(
    () => getSiteConfigCached(),
    null,
    2000
  )
  config = configResult.data
  const dbDown = configResult.dbDown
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
  const navbarConfig = (() => {
    const raw = config?.navbar_config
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

  if (dbDown) {
    return <DbDownPage lang={lang} />
  }

  return (
    <>
      <Navbar dict={dict} lang={lang} logoUrls={logoUrls} navConfig={navbarConfig as any} />
      <div className="min-h-screen">
        {children}
      </div>
      <CookieConsent dict={dict} lang={lang} />
    </>
  )
}
