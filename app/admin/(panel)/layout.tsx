import { getSession } from '@/lib/session'
import AdminLayoutClient from '@/components/admin/AdminLayoutClient'
import { redirect } from 'next/navigation'
import { getAdminDictionary } from '@/lib/admin-dictionary'
import { prisma } from '@/lib/db'
import { ADMIN_PERMISSION_LIST, isSuperAdmin, normalizePermissions } from '@/lib/admin-permissions'

export const metadata = {
  title: 'Admin Panel - StudentBiz',
  description: 'Professional admin panel for StudentBiz',
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Check authentication
  const session = await getSession()
  
  // Require authentication for admin pages
  if (!session?.userId) {
    redirect('/admin/login')
  }

  const { dict, lang } = await getAdminDictionary()

  const adminRecord = await prisma.admin.findUnique({ where: { id: Number(session.userId) } })
  const adminPermissions = adminRecord
    ? (isSuperAdmin(adminRecord.role) ? ADMIN_PERMISSION_LIST : normalizePermissions(adminRecord.permissions))
    : []

  let pendingApplications = 0
  try {
    pendingApplications = await prisma.application.count({ where: { status: 'pending' } })
  } catch {
    pendingApplications = 0
  }

  const config = await prisma.siteConfig.findFirst()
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

  const todayLabel = new Intl.DateTimeFormat(lang === 'hy' ? 'hy-AM' : 'en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())

  return (
    <AdminLayoutClient
      dict={dict}
      lang={lang}
      pendingApplications={pendingApplications}
      todayLabel={todayLabel}
      logoUrls={logoUrls}
      adminName={adminRecord?.username || 'Admin'}
      adminRole={adminRecord?.role || 'admin'}
      adminAvatarUrl={adminRecord?.avatar_url || ''}
      adminPermissions={adminPermissions}
    >
      {children}
    </AdminLayoutClient>
  )
}
