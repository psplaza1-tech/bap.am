'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function WebsiteError({
  error,
  reset
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const pathname = usePathname() || ''
  const isHy = pathname.startsWith('/hy')

  useEffect(() => {
    console.error('Website error:', error)
  }, [error])

  const title = isHy ? 'Տվյալների բազան անջատված է' : 'Database is unavailable'
  const subtitle = isHy
    ? 'Խնդրում ենք մի փոքր սպասել կամ փորձել նորից։'
    : 'Please wait a moment or try again.'
  const hint = isHy
    ? 'Եթե խնդիրը շարունակվի, կապվեք ադմինիստրատորի հետ։'
    : 'If the problem persists, contact the administrator.'
  const retryLabel = isHy ? 'Կրկին փորձել' : 'Try again'

  return (
    <main className="min-h-[70vh] flex items-center justify-center bg-white px-6 py-16">
      <div className="max-w-2xl w-full text-center border border-slate-200 rounded-2xl p-10 shadow-sm bg-white">
        <div className="text-sm font-black tracking-[0.2em] text-[#253894] uppercase mb-4">
          StudentBiz
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-4">
          {title}
        </h1>
        <p className="text-slate-600 mb-2">{subtitle}</p>
        <p className="text-slate-500 text-sm mb-6">{hint}</p>
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#253894] text-white font-bold hover:bg-blue-900 transition"
        >
          {retryLabel}
        </button>
      </div>
    </main>
  )
}
