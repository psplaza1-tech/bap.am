import { prisma } from '@/lib/db'
import FooterSettingsClient from './client'
import { getAdminDictionary } from '@/lib/admin-dictionary'

export const revalidate = 0

export default async function FooterSettingsPage() {
  const [dbConfig, adminDict] = await Promise.all([
    prisma.siteConfig.findFirst(),
    getAdminDictionary()
  ])
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">{adminDict.dict.admin?.settings_footer?.title || 'Footer'}</h1>
        <p className="text-slate-500 mt-2">{adminDict.dict.admin?.settings_footer?.subtitle || 'Footer settings and preview.'}</p>
      </div>
      <FooterSettingsClient dbConfig={dbConfig} dict={adminDict.dict} />
    </div>
  )
}
