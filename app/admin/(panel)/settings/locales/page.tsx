import { getAdminDictionary } from '@/lib/admin-dictionary'

export const revalidate = 0

export default async function LocalesSettingsPage() {
  const { dict } = await getAdminDictionary()
  const s = dict.admin?.settings_locales

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">{s?.title || 'Languages'}</h1>
        <p className="text-slate-500 mt-2">{s?.subtitle || 'EN/HY content and interface translations.'}</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-4">
        <h3 className="text-lg font-bold text-slate-900">{s?.dicts_title || 'Dictionaries'}</h3>
        <p className="text-sm text-slate-500">
          {s?.dicts_desc || 'Translations are currently stored in project dictionaries. If you want to edit them via the admin panel, let me know and I will add an editor.'}
        </p>
      </div>
    </div>
  )
}
