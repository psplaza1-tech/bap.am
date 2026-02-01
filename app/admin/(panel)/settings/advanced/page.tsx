import { prisma } from '@/lib/db'
import { AdvancedSettingsForm } from './client'
import { getAdminDictionary } from '@/lib/admin-dictionary'

export const revalidate = 0

export default async function AdvancedSettingsPage() {
    const [dbConfig, adminDict] = await Promise.all([
        prisma.siteConfig.findFirst(),
        getAdminDictionary()
    ])
    const s = adminDict.dict.admin?.settings_advanced

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-extrabold text-[#0f172a]">{s?.title || 'Global settings'}</h1>
                <p className="text-gray-500 mt-1">{s?.subtitle || 'Manage core site parameters'}</p>
            </div>

            <AdvancedSettingsForm dbConfig={dbConfig} dict={adminDict.dict} />
        </div>
    )
}
