import { prisma } from '@/lib/db'
import { getDictionary } from '@/lib/dictionary'
import { Locale } from '@/i18n-config'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Calendar } from 'lucide-react'
import { notFound } from 'next/navigation'
import NewsSlider from '@/components/news/NewsSlider'
import type { Metadata } from 'next'
import { getBaseUrl } from '@/lib/seo'
import DbDownPage from '@/components/DbDownPage'
import { safeDbCall } from '@/lib/db-safe'

export const revalidate = 10

export async function generateMetadata({
  params
}: {
  params: Promise<{ lang: Locale; id: string }>
}): Promise<Metadata> {
  const { lang, id } = await params
  const baseUrl = getBaseUrl()
  const isHy = lang === 'hy'
  const fallbackTitle = isHy ? 'Նորություն | StudentBiz' : 'News | StudentBiz'
  let title = fallbackTitle
  let description = isHy
    ? 'StudentBiz-ի վերջին նորությունը։'
    : 'Latest update from StudentBiz.'

  try {
    const newsItem = await prisma.news.findUnique({ where: { id: parseInt(id) } })
    if (newsItem) {
      title = `${isHy ? newsItem.title_hy : newsItem.title_en} | StudentBiz`
      description = (isHy ? newsItem.content_hy : newsItem.content_en).slice(0, 160)
    }
  } catch {
    // ignore
  }

  const canonical = `${baseUrl}/${lang}/news/${id}`
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/news/${id}`,
        hy: `${baseUrl}/hy/news/${id}`
      }
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'StudentBiz',
      locale: isHy ? 'hy_AM' : 'en_US',
      type: 'article'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description
    }
  }
}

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
    let toProcess = raw
    if (typeof raw === 'string') {
      try {
        toProcess = JSON.parse(raw)
      } catch {
        images = [raw]
        toProcess = null
      }
    }

    if (toProcess) {
      if (typeof toProcess === 'string') {
        images = [toProcess]
      } else if (Array.isArray(toProcess)) {
        images = toProcess
          .map((item): string | null => {
            if (typeof item === 'string') return item
            if (typeof item === 'object' && item !== null && 'url' in item) {
              const obj = item as Record<string, unknown>
              return typeof obj.url === 'string' ? obj.url : null
            }
            return null
          })
          .filter((url): url is string => url !== null)
      } else if (typeof toProcess === 'object' && toProcess !== null && 'url' in toProcess) {
        const obj = toProcess as Record<string, unknown>
        if (typeof obj.url === 'string') {
          images = [obj.url]
        }
      }
    }
  } catch {
    images = []
  }

  const normalized = images
    .map((img) => normalizeImageUrl(img))
    .filter((img): img is string => Boolean(img))

  if (normalized.length === 0) {
    return ['https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200']
  }

  return normalized
}


export default async function SingleNewsPage({ 
  params 
}: { 
  params: Promise<{ lang: Locale, id: string }> 
}) {
  const { lang, id } = await params
  const dict = await getDictionary(lang)

  // Получаем новость
  const newsResult = await safeDbCall(
    () => prisma.news.findUnique({ where: { id: parseInt(id) } }),
    null,
    2000
  )

  if (newsResult.dbDown) {
    return <DbDownPage lang={lang} />
  }
  const newsItem = newsResult.data

  if (!newsItem) return notFound()

  // Выбираем язык
  const title = lang === 'hy' ? newsItem.title_hy : newsItem.title_en
  const content = lang === 'hy' ? newsItem.content_hy : newsItem.content_en
  
  // Парсим картинки
  const images = parseImages(newsItem.image_url)
  const baseUrl = getBaseUrl()
  const schemaImages = images.map((img) => `${baseUrl}${img.startsWith('/') ? img : `/${img}`}`)

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-32 pb-16 sm:pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <Link href={`/${lang}/news`} className="inline-flex items-center text-gray-500 hover:text-[#253894] transition mb-8 font-bold text-sm">
            <ArrowLeft size={16} className="mr-2"/> {dict.news.all_news}
        </Link>

        {/* Header */}
        <h1 className="text-3xl md:text-5xl font-extrabold text-[#253894] mb-6 leading-tight">
            {title}
        </h1>

        <div className="flex items-center gap-4 text-gray-400 text-sm mb-10 border-b border-gray-100 pb-8">
            <span className="flex items-center gap-2"><Calendar size={16}/> {new Date(newsItem.publish_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <span className="text-[#63A900] font-bold">News</span>
        </div>

        {/* Main Image / Slider */}
        <div className="mb-12">
             <NewsSlider images={images} title={title} />
        </div>

        {/* Content */}
        <div className="prose prose-lg max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
            {content}
        </div>

        {/* Gallery Grid (если картинок больше одной) */}
        {images.length > 1 && (
            <div className="mt-16 pt-16 border-t border-gray-100">
                <h3 className="font-bold text-2xl mb-6 text-[#0f172a]">Gallery</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {images.map((img, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer">
                            <Image 
                                src={img} 
                                alt="" 
                                fill 
                                className="object-cover transition duration-500 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition duration-300"></div>
                        </div>
                    ))}
                </div>
            </div>
        )}

      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: title,
            datePublished: newsItem.publish_date instanceof Date
              ? newsItem.publish_date.toISOString()
              : new Date(newsItem.publish_date as unknown as string).toISOString(),
            image: schemaImages.length > 0 ? schemaImages : undefined,
            author: { '@type': 'Organization', name: 'StudentBiz' },
            publisher: {
              '@type': 'Organization',
              name: 'StudentBiz',
              logo: {
                '@type': 'ImageObject',
                url: `${baseUrl}/favicon.ico`
              }
            },
            mainEntityOfPage: `${baseUrl}/${lang}/news/${newsItem.id}`
          })
        }}
      />
    </div>
  )
}
