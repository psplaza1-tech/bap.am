import { prisma } from '@/lib/db'
import { getAdminDictionary } from '@/lib/admin-dictionary'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { ADMIN_PERMISSION_LIST, isSuperAdmin, normalizePermissions } from '@/lib/admin-permissions'
import AdminUsersClient from '@/components/admin/AdminUsersClient'

export const revalidate = 0

export default async function AdminUsersPage() {
  const session = await getSession()
  if (!session?.userId) {
    redirect('/admin/login')
  }

  const { dict } = await getAdminDictionary()
  const [admins, currentAdmin] = await Promise.all([
    prisma.admin.findMany({ orderBy: { id: 'asc' } }),
    prisma.admin.findUnique({ where: { id: Number(session.userId) } })
  ])

  const currentPermissions = currentAdmin
    ? (isSuperAdmin(currentAdmin.role) ? ADMIN_PERMISSION_LIST : normalizePermissions(currentAdmin.permissions))
    : []

  if (!currentAdmin || (!isSuperAdmin(currentAdmin.role) && !currentPermissions.includes('manage_users'))) {
    redirect('/admin')
  }

  return <AdminUsersClient admins={admins} dict={dict} />
}
