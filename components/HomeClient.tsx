"use client"

import { hy, enUS } from 'date-fns/locale'
import HeroSection from './home/HeroSection'
import StatsSection from './home/StatsSection'
import EventsSection from './home/EventsSection'
import NewsSection from './home/NewsSection'
import GallerySection from './home/GallerySection'
import ProfessionalFooter from './ProfessionalFooter'
import { Event, News, Gallery, HomeSettings } from './home/types'
import type { Dictionary } from '@/lib/types'
import type { Locale as DateFnsLocale } from 'date-fns'

export default function HomeClient({
  initialEvents,
  initialNews,
  initialGallery,
  dict,
  lang,
  settings,
  logoUrls,
  footerConfig,
  contactEmail,
  socialLinks
}: {
  initialEvents: Event[],
  initialNews: News[],
  initialGallery: Gallery[],
  dict: Dictionary,
  lang: string,
  settings: HomeSettings,
  logoUrls?: string[] | null,
  footerConfig?: unknown,
  contactEmail?: string | null,
  socialLinks?: { facebook?: string; instagram?: string; linkedin?: string } | null
}) {
  const dateLocale: DateFnsLocale = lang === 'hy' ? hy : enUS

  return (
    <main className="font-sans bg-white">
      <HeroSection settings={settings} lang={lang} dict={dict} />

      <StatsSection settings={settings} lang={lang} />

      <EventsSection events={initialEvents} dict={dict} dateLocale={dateLocale} />

      <NewsSection news={initialNews} lang={lang} dict={dict} dateLocale={dateLocale} />

      <GallerySection gallery={initialGallery} lang={lang} dict={dict} />

      <ProfessionalFooter
        logoUrls={logoUrls}
        footerConfig={footerConfig as any}
        contactEmail={contactEmail}
        socialLinks={socialLinks}
      />
    </main>
  )
}
