import { prisma } from '@/lib/db'
import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/i18n-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Calendar, Clock, ArrowLeft } from 'lucide-react'
import { getBaseUrl } from '@/lib/seo'
import { notFound } from 'next/navigation'
import DbDownPage from '@/components/DbDownPage'
import { safeDbCall } from '@/lib/db-safe'

export const revalidate = 10

export async function generateMetadata({
  params
}: {
  params: Promise<{ lang: string; id: string }>
}): Promise<Metadata> {
  const { lang, id } = await params
  const baseUrl = getBaseUrl()
  const isHy = lang === 'hy'

  let title = isHy ? 'Միջոցառում | StudentBiz' : 'Event | StudentBiz'
  let description = isHy
    ? 'Միջոցառման մանրամասներ StudentBiz էկոհամակարգում։'
    : 'Event details in the StudentBiz ecosystem.'

  try {
    const event = await prisma.event.findUnique({ where: { id: Number(id) } })
    if (event?.title) {
      title = `${event.title} | StudentBiz`
    }
  } catch {
    // ignore
  }

  const canonical = `${baseUrl}/${lang}/events/${id}`
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/events/${id}`,
        hy: `${baseUrl}/hy/events/${id}`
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

export default async function EventDetailsPage({
  params
}: {
  params: Promise<{ lang: Locale; id: string }>
}) {
  const { lang, id } = await params
  const dict = await getDictionary(lang)

  const eventResult = await safeDbCall(
    () => prisma.event.findUnique({ where: { id: Number(id) } }),
    null,
    2000
  )

  if (eventResult.dbDown) {
    return <DbDownPage lang={lang} />
  }
  const event = eventResult.data

  if (!event) return notFound()

  const startDate =
    event.event_date instanceof Date
      ? event.event_date.toISOString()
      : new Date(event.event_date as unknown as string).toISOString()

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-32 pb-16 sm:pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href={`/${lang}/events`}
          className="inline-flex items-center text-gray-500 hover:text-[#253894] transition mb-8 font-bold text-sm"
        >
          <ArrowLeft size={16} className="mr-2" /> {dict.events.title || 'Events'}
        </Link>

        <h1 className="text-3xl md:text-5xl font-extrabold text-[#253894] mb-6 leading-tight">
          {event.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-gray-400 text-sm mb-10 border-b border-gray-100 pb-8">
          <span className="flex items-center gap-2">
            <Calendar size={16} />
            {new Date(event.event_date).toLocaleDateString(lang === 'hy' ? 'hy-AM' : 'en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })}
          </span>
          <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
          <span className="flex items-center gap-2">
            <Clock size={16} />
            {new Date(event.event_date).toLocaleTimeString(lang === 'hy' ? 'hy-AM' : 'en-US', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>

        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
          <p className="text-slate-600">
            {lang === 'hy'
              ? 'Միջոցառման մանրամասները շուտով կհրապարակվեն։'
              : 'Event details will be published soon.'}
          </p>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: event.title,
            startDate,
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            eventStatus: 'https://schema.org/EventScheduled',
            location: {
              '@type': 'Place',
              name: 'StudentBiz',
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Yerevan',
                addressCountry: 'AM'
              }
            },
            organizer: {
              '@type': 'Organization',
              name: 'StudentBiz',
              url: `${getBaseUrl()}/${lang}`
            }
          })
        }}
      />
    </div>
  )
}
