import { prisma } from '@/lib/db'
import NavbarSettingsClient from './client'
import { getAdminDictionary } from '@/lib/admin-dictionary'
import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/i18n-config'

export const revalidate = 0

export default async function NavbarSettingsPage() {
  const [dbConfig, adminDict, siteEn, siteHy] = await Promise.all([
    prisma.siteConfig.findFirst(),
    getAdminDictionary(),
    getDictionary('en' as Locale),
    getDictionary('hy' as Locale)
  ])
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">{adminDict.dict.admin?.settings_navbar?.title || 'Navbar'}</h1>
        <p className="text-slate-500 mt-2">{adminDict.dict.admin?.settings_navbar?.subtitle || 'Navigation settings and preview.'}</p>
      </div>

      <NavbarSettingsClient
        dbConfig={dbConfig}
        dict={adminDict.dict}
        siteDicts={{ en: siteEn, hy: siteHy }}
      />
    </div>
  )
}
