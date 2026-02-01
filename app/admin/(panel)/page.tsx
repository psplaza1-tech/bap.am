import AdminDashboard from '@/components/admin/AdminDashboard'
import { prisma } from '@/lib/db'
import { getAdminDictionary } from '@/lib/admin-dictionary'
import { format } from 'date-fns'

export const revalidate = 0

export default async function AdminPage() {
  const { dict } = await getAdminDictionary()

  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const monthAhead = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

  let stats = {
    newsTotal: 0,
    newsNew: 0,
    galleryTotal: 0,
    galleryNew: 0,
    applicationsTotal: 0,
    applicationsPending: 0,
    applicationsNew: 0,
    eventsUpcoming: 0,
    logsTotal: 0,
  }

  let recentLogs: Array<{ id: number; action: string; entity: string; details: string; admin_name: string; created_at: string }> = []
  let lastActivityLabel = '-'

  try {
    const [
      newsTotal,
      newsNew,
      galleryTotal,
      galleryNew,
      applicationsTotal,
      applicationsNew,
      applicationsPending,
      eventsUpcoming,
      logsTotal,
      logs,
    ] = await Promise.all([
      prisma.news.count(),
      prisma.news.count({ where: { created_at: { gte: weekAgo } } }),
      prisma.gallery.count(),
      prisma.gallery.count({ where: { created_at: { gte: weekAgo } } }),
      prisma.application.count(),
      prisma.application.count({ where: { created_at: { gte: weekAgo } } }),
      prisma.application.count({ where: { status: 'pending' } }),
      prisma.event.count({ where: { event_date: { gte: now, lte: monthAhead } } }),
      prisma.auditLog.count(),
      prisma.auditLog.findMany({ orderBy: { created_at: 'desc' }, take: 6 }),
    ])

    stats = {
      newsTotal,
      newsNew,
      galleryTotal,
      galleryNew,
      applicationsTotal,
      applicationsPending,
      applicationsNew,
      eventsUpcoming,
      logsTotal,
    }

    recentLogs = logs.map((log) => ({
      id: log.id,
      action: log.action,
      entity: log.entity,
      details: log.details,
      admin_name: log.admin_name,
      created_at: format(new Date(log.created_at), 'dd.MM.yyyy HH:mm'),
    }))

    if (logs.length > 0) {
      lastActivityLabel = format(new Date(logs[0].created_at), 'dd.MM.yyyy HH:mm')
    }
  } catch {
    stats = {
      newsTotal: 0,
      newsNew: 0,
      galleryTotal: 0,
      galleryNew: 0,
      applicationsTotal: 0,
      applicationsPending: 0,
      applicationsNew: 0,
      eventsUpcoming: 0,
      logsTotal: 0,
    }
  }

  return (
    <AdminDashboard
      dict={dict}
      stats={stats}
      recentLogs={recentLogs}
      lastActivityLabel={lastActivityLabel}
    />
  )
}
