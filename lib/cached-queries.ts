import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/db'

export const getSiteConfigCached = unstable_cache(
  async () => prisma.siteConfig.findFirst(),
  ['site-config'],
  { revalidate: 10, tags: ['site-config'] }
)

export const getHomeSettingsCached = unstable_cache(
  async () => prisma.homeSettings.findFirst(),
  ['home-settings'],
  { revalidate: 10, tags: ['home-settings'] }
)

export const getUpcomingEventsCached = unstable_cache(
  async () =>
    prisma.event.findMany({
      where: { event_date: { gte: new Date() } },
      orderBy: { event_date: 'asc' },
      take: 10
    }),
  ['events-upcoming'],
  { revalidate: 10, tags: ['events'] }
)

export const getLatestNewsCached = unstable_cache(
  async () =>
    prisma.news.findMany({
      orderBy: { publish_date: 'desc' },
      take: 3
    }),
  ['news-latest'],
  { revalidate: 10, tags: ['news'] }
)

export const getLatestGalleryCached = unstable_cache(
  async () =>
    prisma.gallery.findMany({
      orderBy: { created_at: 'desc' },
      take: 6
    }),
  ['gallery-latest'],
  { revalidate: 10, tags: ['gallery'] }
)
