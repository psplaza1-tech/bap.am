'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Dictionary } from '@/lib/types'

type Props = {
  dict?: Dictionary
  lang?: string
}

const STORAGE_KEY = 'cookie_consent'

export default function CookieConsent({ dict, lang = 'hy' }: Props) {
  const labels = dict?.cookie || {
    title: 'We use cookies',
    description: 'We use cookies to improve the experience and analyze traffic. You can accept or decline non-essential cookies.',
    accept: 'Accept',
    decline: 'Decline',
    learn_more: 'Privacy Policy'
  }

  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (!stored) setVisible(true)
    } catch {
      setVisible(true)
    }
  }, [])

  const setConsent = (value: 'accepted' | 'rejected') => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value)
      document.cookie = `cookie_consent=${value}; path=/; max-age=31536000; SameSite=Lax`
    } catch {
      // Ignore storage errors; still hide the banner.
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-4 pb-6">
      <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-black text-slate-900">{labels.title}</p>
            <p className="text-xs text-slate-600 max-w-2xl">{labels.description}</p>
            <Link
              href={`/${lang}/policy`}
              className="inline-flex items-center text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-slate-800 transition"
            >
              {labels.learn_more}
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => setConsent('rejected')}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-black uppercase tracking-[0.2em] hover:border-slate-300 hover:text-slate-900 transition"
            >
              {labels.decline}
            </button>
            <button
              type="button"
              onClick={() => setConsent('accepted')}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition"
            >
              {labels.accept}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
