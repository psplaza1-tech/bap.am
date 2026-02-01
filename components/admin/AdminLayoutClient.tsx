'use client'

import { useState, useTransition } from 'react'
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ClipboardList,
  CalendarDays,
  ScrollText,
  Globe,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { logoutAction, setAdminLocaleAction } from '@/app/admin/actions'
import type { Dictionary } from '@/lib/types'
import Logo from '@/components/Logo'

interface AdminLayoutClientProps {
  children: React.ReactNode
  dict: Dictionary
  lang: 'en' | 'hy'
  pendingApplications: number
  todayLabel: string
  logoUrls?: string[] | null
  adminName: string
  adminRole: string
  adminAvatarUrl?: string | null
  adminPermissions: string[]
}

export default function AdminLayoutClient({
  children,
  dict,
  lang,
  pendingApplications,
  todayLabel,
  logoUrls,
  adminName,
  adminRole,
  adminAvatarUrl,
  adminPermissions
}: AdminLayoutClientProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const pathname = usePathname()
  const router = useRouter()

  const sidebar = dict?.admin?.sidebar
  const hasPermission = (permission?: string | null) =>
    !permission || adminRole === 'super_admin' || adminPermissions.includes(permission)

  const navItems = [
    { icon: LayoutDashboard, label: sidebar?.dashboard || 'Dashboard', href: '/admin', badge: null, permission: null },
    { icon: FileText, label: sidebar?.news || 'News', href: '/admin/news', badge: null, permission: 'manage_news' },
    { icon: ImageIcon, label: sidebar?.gallery || 'Gallery', href: '/admin/gallery', badge: null, permission: 'manage_gallery' },
    {
      icon: ClipboardList,
      label: sidebar?.applications || 'Applications',
      href: '/admin/applications',
      badge: pendingApplications > 0 ? String(pendingApplications) : null,
      permission: 'manage_applications'
    },
    { icon: CalendarDays, label: sidebar?.events || 'Events', href: '/admin/events', badge: null, permission: 'manage_events' },
    { icon: ScrollText, label: sidebar?.logs || 'Logs', href: '/admin/logs', badge: null, permission: 'view_logs' },
    { icon: Users, label: sidebar?.users || 'Users', href: '/admin/users', badge: null, permission: 'manage_users' },
    { icon: Settings, label: sidebar?.settings || 'Settings', href: '/admin/settings', badge: null, permission: 'manage_settings' },
  ]

  const visibleNavItems = navItems.filter((item) => hasPermission(item.permission))

  const isActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin'
    }
    return pathname === href || pathname.startsWith(href + '/')
  }
  const activeItem = visibleNavItems.find((item) => isActive(item.href))
  const extraLabel = pathname?.startsWith('/admin/about')
    ? (sidebar?.about || 'About')
    : pathname?.startsWith('/admin/contact')
      ? (sidebar?.contact || 'Contact')
      : null

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await logoutAction()
    }
  }

  const handleLocaleChange = (locale: 'hy' | 'en') => {
    if (locale === lang) return
    startTransition(async () => {
      await setAdminLocaleAction(locale)
      router.refresh()
    })
  }

  return (
    <div className="flex h-screen bg-slate-100/70 overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', bounce: 0.2 }}
            className="hidden md:flex w-72 bg-white text-slate-900 flex-col shadow-xl border-r border-slate-200"
          >
            {/* Logo Section */}
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 flex-nowrap overflow-x-auto">
                  {(logoUrls && logoUrls.length > 0 ? logoUrls : [null]).map((src, idx) => (
                    <div key={`${src ?? 'default'}-${idx}`} className="w-10 h-10 overflow-hidden">
                      <Logo className="w-full h-full object-contain" src={src || undefined} />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500">{sidebar?.role || adminRole || 'Admin Panel'}</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {visibleNavItems.map((item) => {
                const Icon = item.icon
                const active = isActive(item.href)

                return (
                  <Link key={item.href} href={item.href}>
                    <motion.div
                      whileHover={{ x: 4 }}
                      className={`group flex items-center justify-between px-4 py-3 rounded-lg transition-all border ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'text-slate-700 border-transparent hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={18} strokeWidth={2} className={active ? 'text-white' : 'text-slate-500 group-hover:text-slate-700'} />
                        <span className="font-semibold text-sm">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-red-500 text-white rounded-full">
                          {item.badge}
                        </span>
                      )}
                      {active && <ChevronRight size={16} className="text-white/70" />}
                    </motion.div>
                  </Link>
                )
              })}
            </nav>

            {/* Logout Button */}
            <div className="p-3 border-t border-slate-200">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-semibold transition-all"
              >
                <LogOut size={18} />
                <span>{sidebar?.logout || 'Logout'}</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="hidden md:flex p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {isSidebarOpen ? <Menu size={24} /> : <Menu size={24} />}
            </motion.button>
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className="md:hidden p-2 hover:bg-slate-100 rounded-lg"
            >
              {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <div>
              <h2 className="text-xl font-bold text-slate-800">{dict?.admin?.topbar?.title || 'Admin Panel'}</h2>
              <p className="text-xs text-slate-500">
                {(activeItem?.label || extraLabel || sidebar?.dashboard || 'Dashboard')} - {dict?.admin?.topbar?.subtitle || 'Professional Management System'}
              </p>
            </div>
          </div>

          {/* Right side info */}
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-800">
                {dict?.admin?.topbar?.welcome || 'Welcome'} {adminName}
              </p>
              <p className="text-xs text-slate-500">{todayLabel}</p>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                {adminAvatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={adminAvatarUrl} alt={adminName} className="w-full h-full object-cover" />
                ) : (
                  (adminName || 'A').charAt(0).toUpperCase()
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1 shadow-sm">
              <Globe size={16} className="text-slate-500" />
              <button
                type="button"
                onClick={() => handleLocaleChange('hy')}
                className={`px-2 py-1 text-xs font-bold rounded-full transition ${
                  lang === 'hy' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
                aria-pressed={lang === 'hy'}
                disabled={isPending}
              >
                HY
              </button>
              <button
                type="button"
                onClick={() => handleLocaleChange('en')}
                className={`px-2 py-1 text-xs font-bold rounded-full transition ${
                  lang === 'en' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
                aria-pressed={lang === 'en'}
                disabled={isPending}
              >
                EN
              </button>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-900 shadow-inner"></div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-slate-200 px-4 py-2"
            >
              <nav className="space-y-1">
                {visibleNavItems.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.href)

                  return (
                    <Link key={item.href} href={item.href}>
                      <div className={`flex items-center gap-3 px-3 py-2 rounded-lg ${
                        active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`}>
                        <Icon size={18} />
                        <span className="text-sm font-bold">{item.label}</span>
                      </div>
                    </Link>
                  )
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-6 md:p-8 max-w-7xl mx-auto w-full"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
