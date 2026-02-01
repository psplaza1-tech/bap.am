import { prisma } from '@/lib/db'
import Link from 'next/link'
import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/i18n-config'
import type { Prisma } from '@prisma/client'
import NewsSlider from '@/components/news/NewsSlider'
import NewsroomCard from '@/components/news/NewsroomCard'
import type { Metadata } from 'next'
import { getBaseUrl } from '@/lib/seo'
import DbDownPage from '@/components/DbDownPage'
import { safeDbCall } from '@/lib/db-safe'

const normalizeImageUrl = (value: string): string | null => {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('http')) return trimmed
  if (trimmed.startsWith('/')) return trimmed
  return `/${trimmed.replace(/^\/+/, '')}`
}

const parseImages = (raw: unknown): string[] => {
  let images: string[] = []
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw

    if (typeof parsed === 'string') {
      const normalized = normalizeImageUrl(parsed)
      if (normalized) return [normalized]
    }

    if (typeof parsed === 'object' && parsed !== null && 'url' in parsed) {
      const url = (parsed as { url: string }).url
      if (typeof url === 'string') {
        const normalized = normalizeImageUrl(url)
        if (normalized) return [normalized]
      }
    }

    if (Array.isArray(parsed)) {
      images = parsed
        .map(item => {
          if (typeof item === 'string') return item
          if (typeof item === 'object' && item !== null && 'url' in item) {
            return (item as { url: string }).url
          }
          return ''
        })
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    } else if (typeof raw === 'string') {
      const direct = normalizeImageUrl(raw)
      if (direct) images = [direct]
    }
  } catch {
    if (typeof raw === 'string') {
      const direct = normalizeImageUrl(raw)
      if (direct) images = [direct]
    }
  }

  const normalized = images
    .map((img) => normalizeImageUrl(img))
    .filter((img): img is string => Boolean(img))

  return normalized
}

export const revalidate = 10

export async function generateMetadata({
  params
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const baseUrl = getBaseUrl()
  const isHy = lang === 'hy'
  const title = isHy ? 'Նորություններ | StudentBiz' : 'Newsroom | StudentBiz'
  const description = isHy
    ? 'Վերջին հայտարարությունները, ծրագրերը և նորությունները StudentBiz-ից։'
    : 'Latest announcements, programs, and updates from StudentBiz.'
  const canonical = `${baseUrl}/${lang}/news`

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/news`,
        hy: `${baseUrl}/hy/news`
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

export default async function NewsPage({
  params,
  searchParams
}: {
  params: Promise<{ lang: string }>,
  searchParams: Promise<{ cat?: string }>
}) {
  const { lang } = await params
  const { cat } = await searchParams
  const dict = await getDictionary(lang as Locale)

  let where: Prisma.NewsWhereInput = {}
  if (cat === 'all') {
     where = {}
  } else if (!cat) {
     where = { category: 'general' }
  } else {
     where = { category: cat }
  }

  const newsResult = await safeDbCall(
    () => prisma.news.findMany({ where, orderBy: { publish_date: 'desc' } }),
    [],
    2000
  )

  if (newsResult.dbDown) {
    return <DbDownPage lang={lang} />
  }
  const news = newsResult.data

  const categories = [
    { id: 'all', label: dict.news.categories?.all || 'All' },
    { id: 'general', label: dict.news.categories?.general || 'General' },
    { id: 'tech', label: dict.news.categories?.tech || 'Tech' },
    { id: 'education', label: dict.news.categories?.education || 'Education' },
    { id: 'business', label: dict.news.categories?.business || 'Business' },
    { id: 'events', label: dict.news.categories?.events || 'Events' },
  ]

  const featured = news.length > 0 ? news[0] : null
  const others = news.length > 1 ? news.slice(1) : []
  const baseUrl = getBaseUrl()
  const newsSchema = news.map((item) => {
    const images = parseImages(item.image_url)
    const headline = lang === 'hy' ? item.title_hy : item.title_en
    return {
      '@type': 'NewsArticle',
      headline: headline || 'StudentBiz News',
      datePublished: item.publish_date instanceof Date
        ? item.publish_date.toISOString()
        : new Date(item.publish_date as unknown as string).toISOString(),
      image: images.length > 0 ? images.map((img) => `${baseUrl}${img.startsWith('/') ? img : `/${img}`}`) : undefined,
      author: {
        '@type': 'Organization',
        name: 'StudentBiz'
      },
      publisher: {
        '@type': 'Organization',
        name: 'StudentBiz',
        logo: {
          '@type': 'ImageObject',
          url: `${baseUrl}/favicon.ico`
        }
      },
      mainEntityOfPage: `${baseUrl}/${lang}/news/${item.id}`
    }
  })

  return (
    <div className="flex flex-col min-h-screen bg-white">
        <header className="pt-24 sm:pt-28 pb-12 sm:pb-16 bg-gradient-to-b from-slate-50 via-white to-white border-b border-slate-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
                    <div className="max-w-2xl">
                        <p className="text-[#63A900] font-black text-xs uppercase tracking-[0.3em] mb-4">Student Business Incubator</p>
                        <h1 className="text-5xl md:text-7xl font-black text-[#0f172a] mb-6 tracking-tight">
                            {dict.news.title || 'Newsroom'}
                        </h1>
                        <p className="text-slate-500 text-lg leading-relaxed">
                            {dict.news.subtitle || 'Latest announcements, opportunities, and updates from StudentBiz.'}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {categories.map((c) => {
                            let isActive = false
                            if (c.id === 'general') isActive = !cat || cat === 'general'
                            else isActive = cat === c.id

                            const href = c.id === 'general'
                                ? `/${lang}/news`
                                : `/${lang}/news?cat=${c.id}`

                            return (
                                <Link
                                    key={c.id}
                                    href={href}
                                    className={`px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-[0.2em] transition-all border ${
                                        isActive
                                        ? 'bg-[#253894] text-white border-[#253894] shadow-lg shadow-blue-900/20'
                                        : 'bg-white text-slate-500 border-slate-200 hover:border-[#253894] hover:text-[#253894]'
                                    }`}
                                >
                                    {c.label}
                                </Link>
                            )
                        })}
                    </div>
                </div>
            </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full">
            {news.length === 0 ? (
                <div className="text-center py-32 text-gray-400">
                    <p>{dict.news.empty}</p>
                </div>
            ) : (
                <>
                    {featured && (() => {
                        const imgs = parseImages(featured.image_url)
                        const safeImages = imgs.length > 0 ? imgs : ['https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200']
                        const date = new Date(featured.publish_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                        const title = lang === 'hy' ? featured.title_hy : featured.title_en
                        const content = lang === 'hy' ? featured.content_hy : featured.content_en
                        const readLabel = lang === 'hy' ? 'Կարդալ ավելին' : 'Read More'

                        return (
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-20">
                                <div className="lg:col-span-7">
                                    <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-100">
                                        <NewsSlider images={safeImages} title={title || 'Featured'} />
                                    </div>
                                </div>
                                <div className="lg:col-span-5 lg:pr-4">
                                    <div className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 mb-4">{date}</div>
                                    <h2 className="text-4xl font-black text-[#253894] mb-4 leading-tight">{title}</h2>
                                    <p className="text-slate-600 text-lg line-clamp-4 mb-8">{content}</p>
                                    <Link
                                        href={`/${lang}/news/${featured.id}`}
                                        className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#253894] text-white font-black uppercase tracking-[0.2em] text-xs hover:bg-[#1a2b7a] transition"
                                    >
                                        {readLabel}
                                    </Link>
                                </div>
                            </div>
                        )
                    })()}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                        {others.map((item) => {
                            const imgs = parseImages(item.image_url)
                            const title = lang === 'hy' ? item.title_hy : item.title_en
                            const content = lang === 'hy' ? item.content_hy : item.content_en
                            const dateLabel = new Date(item.publish_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                            const readLabel = lang === 'hy' ? 'Կարդալ' : 'Read'

                            return (
                                <NewsroomCard
                                    key={item.id}
                                    title={title || 'News'}
                                    content={content || ''}
                                    dateLabel={dateLabel}
                                    categoryLabel={item.category || 'News'}
                                    href={`/${lang}/news/${item.id}`}
                                    readLabel={readLabel}
                                    images={imgs}
                                />
                            )
                        })}
                    </div>
                </>
            )}
        </main>

        <footer className="bg-white border-t border-gray-200 py-8 text-center text-xs text-gray-400">
            &copy; 2025 StudentBiz Newsroom.
        </footer>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'ItemList',
              itemListElement: newsSchema.map((item, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item
              }))
            })
          }}
        />
    </div>
  )
}
