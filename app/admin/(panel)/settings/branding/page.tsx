import { prisma } from '@/lib/db'
import BrandingSettingsClient from './client'
import { getAdminDictionary } from '@/lib/admin-dictionary'

export const revalidate = 0

export default async function BrandingSettingsPage() {
  const [dbConfig, adminDict] = await Promise.all([
    prisma.siteConfig.findFirst(),
    getAdminDictionary()
  ])
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">{adminDict.dict.admin?.settings_branding?.title || 'Branding'}</h1>
        <p className="text-slate-500 mt-2">{adminDict.dict.admin?.settings_branding?.subtitle || 'Upload and manage logos.'}</p>
      </div>
      <BrandingSettingsClient dbConfig={dbConfig} dict={adminDict.dict} />
    </div>
  )
}
