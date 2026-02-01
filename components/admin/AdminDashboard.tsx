'use client'

import { BarChart3, FileText, Images, Users, TrendingUp, Clock, CheckCircle, AlertCircle, ClipboardList, CalendarDays, ScrollText, Info, Phone } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Dictionary } from '@/lib/types'

type DashboardStats = {
  newsTotal: number
  newsNew: number
  galleryTotal: number
  galleryNew: number
  applicationsTotal: number
  applicationsPending: number
  applicationsNew: number
  eventsUpcoming: number
  logsTotal: number
}

type RecentLog = {
  id: number
  action: string
  entity: string
  details: string
  admin_name: string
  created_at: string
}

interface AdminDashboardProps {
  dict: Dictionary
  stats: DashboardStats
  recentLogs: RecentLog[]
  lastActivityLabel: string
}

interface StatCardProps {
  icon: React.ReactNode
  title: string
  value: string | number
  change: string
  trend: 'up' | 'down' | 'stable'
  color: 'blue' | 'green' | 'purple' | 'orange'
}

function StatCard({ icon, title, value, change, trend, color }: StatCardProps) {
  const colorMap = {
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    green: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    purple: 'text-purple-600 bg-purple-50 border-purple-100',
    orange: 'text-amber-600 bg-amber-50 border-amber-100',
  }

  const trendColor = {
    up: 'text-green-600',
    down: 'text-red-600',
    stable: 'text-slate-600',
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all border border-slate-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg border ${colorMap[color]}`}>
          <div className="text-current">{icon}</div>
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold ${trendColor[trend]}`}>
          {trend === 'up' && <TrendingUp size={14} />}
          {trend === 'down' && <TrendingUp size={14} className="rotate-180" />}
          <span>{change}</span>
        </div>
      </div>

      <h3 className="text-slate-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-black text-slate-900">{value}</p>
    </motion.div>
  )
}

export default function AdminDashboard({
  dict,
  stats,
  recentLogs,
  lastActivityLabel
}: AdminDashboardProps) {
  const t = dict?.admin?.dashboard
  const labels = t?.labels

  const statsCards: StatCardProps[] = [
    {
      icon: <FileText size={24} />,
      title: t?.stats?.news || 'News',
      value: stats.newsTotal,
      change: stats.newsNew > 0 ? `+${stats.newsNew} ${labels?.new_this_week || 'new this week'}` : (labels?.no_change || 'No new this week'),
      trend: stats.newsNew > 0 ? 'up' : 'stable',
      color: 'blue',
    },
    {
      icon: <Images size={24} />,
      title: t?.stats?.media || 'Gallery',
      value: stats.galleryTotal,
      change: stats.galleryNew > 0 ? `+${stats.galleryNew} ${labels?.new_this_week || 'new this week'}` : (labels?.no_change || 'No new this week'),
      trend: stats.galleryNew > 0 ? 'up' : 'stable',
      color: 'green',
    },
    {
      icon: <Users size={24} />,
      title: t?.stats?.apps || 'Applications',
      value: stats.applicationsTotal,
      change: `${stats.applicationsPending} ${labels?.pending || 'pending'}`,
      trend: stats.applicationsPending > 0 ? 'up' : 'stable',
      color: 'purple',
    },
    {
      icon: <BarChart3 size={24} />,
      title: t?.stats?.events || 'Events',
      value: stats.eventsUpcoming,
      change: `${stats.eventsUpcoming} ${labels?.upcoming || 'upcoming'}`,
      trend: stats.eventsUpcoming > 0 ? 'up' : 'stable',
      color: 'orange',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-black text-slate-900 mb-2">{t?.title || 'Overview'}</h1>
          <p className="text-slate-600">{t?.subtitle || 'Welcome to StudentBiz Control Panel'}</p>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-6 py-3 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold shadow-sm hover:shadow-md transition-all"
          >
            {t?.actions?.report || 'Generate Report'}
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ staggerChildren: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {statsCards.map((stat, idx) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <StatCard {...stat} />
          </motion.div>
        ))}
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-slate-200"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-slate-900">{t?.recent_activity || 'Recent Activity'}</h2>
            <motion.div className="text-xs font-bold text-slate-400">
              {t?.last_activity || 'Last activity'}: {lastActivityLabel}
            </motion.div>
          </div>

          {recentLogs.length === 0 ? (
            <div className="text-sm text-slate-500">{t?.no_activity || 'No recent activity'}</div>
          ) : (
            <div className="space-y-4">
              {recentLogs.map((activity, idx) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-start gap-4 p-4 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
                >
                  <div className={`mt-1 ${activity.action === 'DELETE' ? 'text-red-500' : activity.action === 'UPDATE' ? 'text-blue-500' : 'text-green-500'}`}>
                    {activity.action === 'DELETE' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 group-hover:text-slate-700 transition-colors">
                      {activity.entity} - {activity.action}
                    </h3>
                    <p className="text-sm text-slate-600">{activity.details}</p>
                    <p className="text-xs text-slate-400 mt-1">{activity.admin_name}</p>
                  </div>

                  <div className="text-xs text-slate-500 flex items-center gap-1 whitespace-nowrap">
                    <Clock size={14} />
                    {activity.created_at}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-slate-200"
        >
          <h2 className="text-2xl font-black text-slate-900 mb-6">{t?.quick_actions || 'Quick Actions'}</h2>

          <div className="space-y-3">
            <motion.a
              href="/admin/news"
              whileHover={{ x: 4 }}
              className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                <FileText size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">{t?.quick?.create_news || 'Create News'}</p>
                <p className="text-xs text-slate-600">{t?.quick?.create_news_sub || 'Write new article'}</p>
              </div>
            </motion.a>

            <motion.a
              href="/admin/gallery"
              whileHover={{ x: 4 }}
              className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
                <Images size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">{t?.quick?.upload_gallery || 'Upload Gallery'}</p>
                <p className="text-xs text-slate-600">{t?.quick?.upload_gallery_sub || 'Add media files'}</p>
              </div>
            </motion.a>

            <motion.a
              href="/admin/applications"
              whileHover={{ x: 4 }}
              className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                <ClipboardList size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">{t?.quick?.applications || 'Applications'}</p>
                <p className="text-xs text-slate-600">{t?.quick?.applications_sub || `${stats.applicationsPending} ${labels?.pending || 'pending'}`}</p>
              </div>
            </motion.a>

            <motion.a
              href="/admin/events"
              whileHover={{ x: 4 }}
              className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
                <CalendarDays size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">{t?.quick?.events || 'Events'}</p>
                <p className="text-xs text-slate-600">{t?.quick?.events_sub || `${stats.eventsUpcoming} ${labels?.upcoming || 'upcoming'}`}</p>
              </div>
            </motion.a>

            <motion.a
              href="/admin/logs"
              whileHover={{ x: 4 }}
              className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
                <ScrollText size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">{t?.quick?.logs || 'Logs'}</p>
                <p className="text-xs text-slate-600">{t?.quick?.logs_sub || `${stats.logsTotal} logs`}</p>
              </div>
            </motion.a>

            <motion.a
              href="/admin/users"
              whileHover={{ x: 4 }}
              className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600 border border-purple-100">
                <Users size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">{t?.quick?.manage_users || 'Manage Users'}</p>
                <p className="text-xs text-slate-600">{t?.quick?.manage_users_sub || 'Access control'}</p>
              </div>
            </motion.a>

            <motion.a
              href="/admin/settings"
              whileHover={{ x: 4 }}
              className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-orange-50 text-orange-600 border border-orange-100">
                <BarChart3 size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">{t?.quick?.settings || 'Settings'}</p>
                <p className="text-xs text-slate-600">{t?.quick?.settings_sub || 'Configure system'}</p>
              </div>
            </motion.a>

            <motion.a
              href="/admin/about"
              whileHover={{ x: 4 }}
              className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                <Info size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">{t?.quick?.about || 'About Us'}</p>
                <p className="text-xs text-slate-600">{t?.quick?.about_sub || 'Edit About page'}</p>
              </div>
            </motion.a>

            <motion.a
              href="/admin/contact"
              whileHover={{ x: 4 }}
              className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                <Phone size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 text-sm">{t?.quick?.contact || 'Contact'}</p>
                <p className="text-xs text-slate-600">{t?.quick?.contact_sub || 'Edit Contact page'}</p>
              </div>
            </motion.a>
          </div>
        </motion.div>
      </div>

      {/* Bottom Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl p-8 shadow-sm border border-slate-200 text-slate-900"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="text-slate-500 text-sm font-semibold mb-2">{t?.system?.status_label || 'System Status'}</p>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
              <p className="font-bold text-lg">{t?.system?.status_ok || 'All Systems Operational'}</p>
            </div>
          </div>

          <div>
            <p className="text-slate-500 text-sm font-semibold mb-2">{t?.system?.last_activity || 'Last Activity'}</p>
            <p className="font-bold text-lg">{lastActivityLabel}</p>
          </div>

          <div>
            <p className="text-slate-500 text-sm font-semibold mb-2">{t?.system?.performance || 'Performance'}</p>
            <p className="font-bold text-lg">{t?.system?.uptime || '99% Uptime'}</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
