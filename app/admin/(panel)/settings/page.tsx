import { getAdminDictionary } from '@/lib/admin-dictionary'
import Link from 'next/link'
import {
  Home,
  Image as ImageIcon,
  Layout,
  Palette,
  Globe,
  FileText,
  Sliders,
  Info,
  Phone
} from 'lucide-react'

export const revalidate = 0

export default async function SettingsPage() {
  const { dict } = await getAdminDictionary()
  const s = dict.admin?.settings_hub

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">{s?.title || dict.admin.settings.title}</h1>
        <p className="text-gray-500 mt-2">{s?.subtitle || 'Manage settings by sections.'}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {[
          {
            title: s?.cards?.home?.title || 'Homepage',
            desc: s?.cards?.home?.desc || 'Hero, stats, slider and content.',
            href: '/admin/settings/home',
            icon: Home,
            tone: 'from-[#253894]/10 to-transparent'
          },
          {
            title: s?.cards?.branding?.title || 'Branding',
            desc: s?.cards?.branding?.desc || 'Logos and visual assets.',
            href: '/admin/settings/branding',
            icon: ImageIcon,
            tone: 'from-[#63A900]/10 to-transparent'
          },
          {
            title: s?.cards?.navbar?.title || 'Navbar',
            desc: s?.cards?.navbar?.desc || 'Navigation structure and style.',
            href: '/admin/settings/navbar',
            icon: Layout,
            tone: 'from-[#253894]/10 to-transparent'
          },
          {
            title: s?.cards?.footer?.title || 'Footer',
            desc: s?.cards?.footer?.desc || 'Contacts and social links.',
            href: '/admin/settings/footer',
            icon: Palette,
            tone: 'from-[#63A900]/10 to-transparent'
          },
          {
            title: s?.cards?.about?.title || 'About',
            desc: s?.cards?.about?.desc || 'Edit About page content.',
            href: '/admin/about',
            icon: Info,
            tone: 'from-[#253894]/10 to-transparent'
          },
          {
            title: s?.cards?.contact?.title || 'Contact',
            desc: s?.cards?.contact?.desc || 'Edit Contact page details.',
            href: '/admin/contact',
            icon: Phone,
            tone: 'from-[#63A900]/10 to-transparent'
          },
          {
            title: s?.cards?.advanced?.title || 'Site & Analytics',
            desc: s?.cards?.advanced?.desc || 'Email, analytics, maintenance.',
            href: '/admin/settings/advanced',
            icon: Sliders,
            tone: 'from-[#253894]/10 to-transparent'
          },
          {
            title: s?.cards?.policy?.title || 'Policies',
            desc: s?.cards?.policy?.desc || 'Policy pages and legal text.',
            href: '/admin/settings/policy',
            icon: FileText,
            tone: 'from-[#253894]/10 to-transparent'
          },
          {
            title: s?.cards?.locales?.title || 'Languages',
            desc: s?.cards?.locales?.desc || 'EN/HY content and localization.',
            href: '/admin/settings/locales',
            icon: Globe,
            tone: 'from-[#63A900]/10 to-transparent'
          }
        ].map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-lg transition-all"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${card.tone} opacity-0 group-hover:opacity-100 transition-opacity`} />
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{card.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">{card.desc}</p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-slate-100 group-hover:bg-white border border-slate-200 flex items-center justify-center">
                  <Icon className="text-slate-700" size={20} />
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
