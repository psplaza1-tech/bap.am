import type { MetadataRoute } from 'next'
import { getBaseUrl } from '@/lib/seo'
import { prisma } from '@/lib/db'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl()
  const now = new Date()
  const staticRoutes = [
    '/',
    '/en',
    '/hy',
    '/en/about',
    '/hy/about',
    '/en/news',
    '/hy/news',
    '/en/gallery',
    '/hy/gallery',
    '/en/contact',
    '/hy/contact',
    '/en/policy',
    '/hy/policy',
    '/en/apply',
    '/hy/apply',
    '/en/events',
    '/hy/events'
  ]
  const staticEntries = staticRoutes.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now
  }))

  const dynamicEntries: MetadataRoute.Sitemap = []
  try {
    const newsItems = prisma.news.findMany({
      select: { id: true, publish_date: true }
    })
    const events = prisma.event.findMany({
      select: { id: true, event_date: true }
    })

    const [news, eventList] = await Promise.all([newsItems, events])
    news.forEach((item) => {
      const lastModified = item.publish_date instanceof Date ? item.publish_date : now
      dynamicEntries.push(
        { url: `${baseUrl}/en/news/${item.id}`, lastModified },
        { url: `${baseUrl}/hy/news/${item.id}`, lastModified }
      )
    })
    eventList.forEach((item) => {
      const lastModified = item.event_date instanceof Date ? item.event_date : now
      dynamicEntries.push(
        { url: `${baseUrl}/en/events/${item.id}`, lastModified },
        { url: `${baseUrl}/hy/events/${item.id}`, lastModified }
      )
    })
  } catch (error) {
    console.warn('Sitemap DB fetch failed:', error)
  }

  return [...staticEntries, ...dynamicEntries]
}
