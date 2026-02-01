import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/i18n-config'

export const revalidate = 10

export default async function PolicyPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const dict = await getDictionary(lang)
  const policy = dict?.policy || {
    title: 'Privacy Policy',
    updated: 'Last updated: January 29, 2026',
    intro: 'This policy explains how StudentBiz collects, uses, and protects your information.',
    sections: [
      {
        title: 'What we collect',
        body: 'We collect information you provide in forms and basic analytics data to improve the platform.'
      },
      {
        title: 'How we use data',
        body: 'We use data to operate the site, communicate with applicants, and improve services.'
      },
      {
        title: 'Cookies',
        body: 'Cookies help us remember preferences and measure traffic. You can accept or decline non-essential cookies.'
      },
      {
        title: 'Your rights',
        body: 'You can request access or deletion of your data by contacting our team.'
      }
    ]
  }

  return (
    <div className="min-h-screen bg-white">
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white pt-24 sm:pt-28 pb-12 sm:pb-16 border-b border-slate-100">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#253894]/10 rounded-full blur-[120px]" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-[#63A900]/10 rounded-full blur-[140px]" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-black uppercase tracking-[0.4em] text-[#63A900]">{policy.updated}</p>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900">{policy.title}</h1>
          <p className="text-slate-600 text-base md:text-lg">{policy.intro}</p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        {policy.sections?.map((section, index) => (
          <div key={section.title || index} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-black">
                {String(index + 1).padStart(2, '0')}
              </div>
              <h2 className="text-xl font-black text-slate-900">{section.title}</h2>
            </div>
            <p className="text-slate-600">{section.body}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
