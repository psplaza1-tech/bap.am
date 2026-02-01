import Link from 'next/link'
import { getAdminDictionary } from '@/lib/admin-dictionary'

export const revalidate = 0

export default async function PolicySettingsPage() {
  const { dict } = await getAdminDictionary()
  const s = dict.admin?.settings_policy

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">{s?.title || 'Policies'}</h1>
        <p className="text-slate-500 mt-2">{s?.subtitle || 'Manage privacy policy and legal text.'}</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-4">
        <h3 className="text-lg font-bold text-slate-900">{s?.page_title || 'Policy page'}</h3>
        <p className="text-sm text-slate-500">
          {s?.page_desc || 'The policy page is currently static. If you need it editable from the admin panel, let me know and I will add an editor.'}
        </p>
        <Link
          href="/en/policy"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#253894] text-white text-sm font-bold hover:opacity-90 transition"
        >
          {s?.open_btn || 'Open policy'}
        </Link>
      </div>
    </div>
  )
}
