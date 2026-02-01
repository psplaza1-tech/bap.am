import { prisma } from '@/lib/db'
import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/i18n-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Calendar, Clock } from 'lucide-react'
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
  const title = isHy ? 'Միջոցառումներ | StudentBiz' : 'Events | StudentBiz'
  const description = isHy
    ? 'Մոտակա հանդիպումներ և միջոցառումներ StudentBiz էկոհամակարգում։'
    : 'Upcoming events and meetings in the StudentBiz ecosystem.'
  const canonical = `${baseUrl}/${lang}/events`

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/events`,
        hy: `${baseUrl}/hy/events`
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

export default async function EventsPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const dict = await getDictionary(lang)

  const eventsResult = await safeDbCall(
    () => prisma.event.findMany({ orderBy: { event_date: 'asc' } }),
    [],
    2000
  )
  if (eventsResult.dbDown) {
    return <DbDownPage lang={lang} />
  }
  const events = eventsResult.data

  const schemaEvents = events.map((event) => ({
    '@type': 'Event',
    name: event.title,
    startDate: event.event_date instanceof Date ? event.event_date.toISOString() : new Date(event.event_date as unknown as string).toISOString(),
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
  }))

  return (
    <div className="min-h-screen bg-white">
      <section className="pt-24 sm:pt-28 pb-12 sm:pb-16 bg-gradient-to-b from-slate-50 via-white to-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-[#63A900] font-black text-xs uppercase tracking-[0.3em] mb-4">
            {dict.events.title || 'Events'}
          </p>
          <h1 className="text-4xl md:text-6xl font-black text-[#0f172a] mb-4">
            {dict.events.subtitle || 'Events & Meetings'}
          </h1>
          <p className="text-slate-500 text-lg">
            {lang === 'hy'
              ? 'Մոտակա հանդիպումներ, ծրագրային սեսիաներ և էկոհամակարգային միջոցառումներ։'
              : 'Upcoming meetings, program sessions, and ecosystem events.'}
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {events.length === 0 ? (
          <div className="py-24 text-center text-slate-400">{dict.events.empty || 'No upcoming events'}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <Link
                key={event.id}
                href={`/${lang}/events/${event.id}`}
                className="group rounded-3xl border border-slate-100 bg-white p-6 shadow-sm hover:shadow-lg transition"
              >
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-slate-400 font-black mb-3">
                  <Calendar size={14} className="text-[#63A900]" />
                  {new Date(event.event_date).toLocaleDateString(lang === 'hy' ? 'hy-AM' : 'en-US', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </div>
                <h3 className="text-xl font-black text-slate-900 group-hover:text-[#253894] transition-colors mb-2">
                  {event.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                  <Clock size={14} className="text-[#253894]" />
                  {new Date(event.event_date).toLocaleTimeString(lang === 'hy' ? 'hy-AM' : 'en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            itemListElement: schemaEvents.map((item, index) => ({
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
