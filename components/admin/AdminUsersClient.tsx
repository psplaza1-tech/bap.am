'use client'

import { useMemo, useState, useTransition } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, UserCog, Key, Shield, Camera, CheckCircle, AlertCircle } from 'lucide-react'
import type { Dictionary } from '@/lib/types'
import { createAdmin, deleteAdmin, updateAdminUser } from '@/app/admin/actions'
import { ADMIN_PERMISSION_LIST, ROLE_PRESETS, isSuperAdmin, normalizePermissions } from '@/lib/admin-permissions'

type AdminUser = {
  id: number
  username: string
  role: string
  permissions: unknown
  avatar_url: string
}

type Toast = {
  id: string
  type: 'success' | 'error'
  message: string
}

export default function AdminUsersClient({
  admins,
  dict
}: {
  admins: AdminUser[]
  dict: Dictionary
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [toasts, setToasts] = useState<Toast[]>([])
  const [createError, setCreateError] = useState<string | null>(null)

  const t = dict?.admin?.users
  const roleLabels = (t?.roles || {}) as Record<string, string>
  const permissionLabels = (t?.permissions || {}) as Record<string, string>

  const roleOptions = useMemo(
    () =>
      (Object.keys(ROLE_PRESETS) as Array<keyof typeof ROLE_PRESETS>).map((key) => ({
        value: key,
        label: roleLabels[key as string] || String(key).replace(/_/g, ' ')
      })),
    [roleLabels]
  )

  const permissionOptions = useMemo(
    () =>
      ADMIN_PERMISSION_LIST.map((permission) => ({
        id: permission,
        label: permissionLabels[permission] || permission.replace(/_/g, ' ')
      })),
    [permissionLabels]
  )

  const showToast = (type: 'success' | 'error', message: string) => {
    const id = Math.random().toString(36).slice(2, 9)
    setToasts((prev) => [...prev, { id, type, message }])
    setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 4000)
  }

  const handleCreate = async (form: HTMLFormElement) => {
    const fd = new FormData(form)
    const username = (fd.get('username') || '').toString().trim()
    const password = (fd.get('password') || '').toString()
    if (username.length < 3 || password.length < 6) {
      const message = t?.validation_error || 'Username must be 3+ chars and password 6+ chars'
      setCreateError(message)
      showToast('error', message)
      return
    }
    setCreateError(null)
    startTransition(async () => {
      try {
        const result = await createAdmin(fd)
        if (result?.success) {
          showToast('success', t?.create_success || 'User created')
          form.reset()
          router.refresh()
        } else {
          const message = result?.error || t?.create_error || 'Create failed'
          setCreateError(message)
          showToast('error', message)
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : t?.create_error || 'Create failed'
        setCreateError(message)
        showToast('error', message)
      }
    })
  }

  const handleUpdate = async (form: HTMLFormElement) => {
    const fd = new FormData(form)
    startTransition(async () => {
      const result = await updateAdminUser(fd)
      if (result?.success) {
        showToast('success', t?.save_success || 'Changes saved')
        router.refresh()
      } else {
        showToast('error', result?.error || t?.save_error || 'Save failed')
      }
    })
  }

  const handleDelete = async (id: number) => {
    if (!confirm(t?.confirm_delete || 'Delete this user?')) return
    startTransition(async () => {
      const result = await deleteAdmin(id)
      if (result?.success) {
        showToast('success', t?.delete_success || 'User deleted')
        router.refresh()
      } else {
        showToast('error', result?.error || t?.delete_error || 'Delete failed')
      }
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f172a]">{t?.title || 'Administrators'}</h1>
          <p className="text-gray-500 mt-1">{t?.subtitle || 'Manage access to the panel'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <UserCog className="text-blue-500" /> {t?.current_users || 'Current users'}
          </h3>

          <div className="space-y-6">
            {admins.map((admin) => {
              const adminPermissions = isSuperAdmin(admin.role)
                ? ADMIN_PERMISSION_LIST
                : normalizePermissions(admin.permissions)

              return (
                <form
                  key={admin.id}
                  onSubmit={(event) => {
                    event.preventDefault()
                    handleUpdate(event.currentTarget)
                  }}
                  className="border border-slate-100 rounded-2xl p-5 bg-slate-50/60"
                >
                  <input type="hidden" name="id" value={admin.id} />
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-200 bg-white flex items-center justify-center">
                        {admin.avatar_url ? (
                          <Image src={admin.avatar_url} alt={admin.username} width={48} height={48} className="object-cover" />
                        ) : (
                          <span className="text-slate-500 font-bold">{admin.username[0].toUpperCase()}</span>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">{admin.username}</p>
                        <p className="text-xs text-gray-400 italic">{t?.role_label || 'Role'}: {roleLabels[admin.role] || admin.role}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 uppercase">
                        <Camera size={14} /> {t?.avatar_label || 'Avatar'}
                        <input type="file" name="avatar" accept="image/*" className="hidden" />
                      </label>
                      <select
                        name="role"
                        defaultValue={admin.role}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                      >
                        {roleOptions.map((role) => (
                          <option key={role.value} value={role.value}>{role.label}</option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="px-4 py-2 rounded-xl bg-[#253894] text-white text-xs font-black uppercase tracking-[0.2em] disabled:opacity-60"
                      >
                        {t?.save_btn || 'Save'}
                      </button>
                      {admins.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDelete(admin.id)}
                          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-slate-400">
                      <Shield size={14} /> {t?.permissions_title || 'Permissions'}
                    </div>
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {permissionOptions.map((permission) => (
                        <label key={permission.id} className="flex items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            name="permissions"
                            value={permission.id}
                            defaultChecked={adminPermissions.includes(permission.id)}
                            className="rounded border-slate-300"
                            disabled={isSuperAdmin(admin.role)}
                          />
                          {permission.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </form>
              )
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
            <Plus className="text-green-500" /> {t?.new_admin || 'New admin'}
          </h3>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              handleCreate(event.currentTarget)
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t?.username_label || 'Username'}</label>
              <input
                name="username"
                required
                minLength={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition"
                placeholder={t?.username_ph || 'admin_name'}
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t?.password_label || 'Password'}</label>
              <div className="relative">
                <input
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition"
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t?.role_label || 'Role'}</label>
              <select name="role" className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50">
                {roleOptions.map((role) => (
                  <option key={role.value} value={role.value}>{role.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">{t?.permissions_title || 'Permissions'}</label>
              <div className="space-y-2">
                {permissionOptions.map((permission) => (
                  <label key={permission.id} className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" name="permissions" value={permission.id} className="rounded border-slate-300" />
                    {permission.label}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">{t?.avatar_label || 'Avatar'}</label>
              <input type="file" name="avatar" accept="image/*" className="w-full text-sm" />
            </div>
            {createError && (
              <div className="text-sm text-red-600 font-semibold">{createError}</div>
            )}
            <button className="w-full py-4 bg-[#253894] text-white rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-60" disabled={isPending}>
              {t?.create_btn || 'Create account'}
            </button>
          </form>
        </div>
      </div>

      <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-md">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-lg backdrop-blur-md border ${
              toast.type === 'success'
                ? 'bg-green-50/90 border-green-200 text-green-800'
                : 'bg-red-50/90 border-red-200 text-red-800'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle size={20} className="flex-shrink-0" />
            ) : (
              <AlertCircle size={20} className="flex-shrink-0" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
