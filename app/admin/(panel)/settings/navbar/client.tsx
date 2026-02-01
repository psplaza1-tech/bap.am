"use client"

import { useMemo, useState } from 'react'
import type { SiteConfig } from '@prisma/client'
import { updateSiteConfig } from '@/app/admin/actions'
import { ArrowUp, ArrowDown, CheckCircle, AlertCircle, Eye } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import type { Dictionary } from '@/lib/types'

type NavLink = {
  id: string
  href: string
  label_en: string
  label_hy: string
  enabled: boolean
}

type NavConfig = {
  cta: {
    label_en: string
    label_hy: string
    href: string
  }
  links: NavLink[]
}

type SocialLinks = {
  facebook: string
  instagram: string
  linkedin: string
}

type Toast = {
  id: string
  type: 'success' | 'error'
  message: string
}

const parseSocialLinks = (value: unknown): SocialLinks => {
  if (!value || typeof value !== 'object') {
    return { facebook: '', instagram: '', linkedin: '' }
  }
  const data = value as Record<string, unknown>
  return {
    facebook: typeof data.facebook === 'string' ? data.facebook : '',
    instagram: typeof data.instagram === 'string' ? data.instagram : '',
    linkedin: typeof data.linkedin === 'string' ? data.linkedin : ''
  }
}

const defaultConfig = (_lang: 'en' | 'hy'): NavConfig => ({
  cta: {
    label_en: 'Apply',
    label_hy: 'Դիմել',
    href: '/{lang}/apply'
  },
  links: [
    { id: 'about', href: '/{lang}/about', label_en: 'About', label_hy: 'Մեր մասին', enabled: true },
    { id: 'news', href: '/{lang}/news', label_en: 'News', label_hy: 'Նորություններ', enabled: true },
    { id: 'events', href: '/{lang}#calendar', label_en: 'Events', label_hy: 'Միջոցառումներ', enabled: true },
    { id: 'gallery', href: '/{lang}/gallery', label_en: 'Gallery', label_hy: 'Պատկերասրահ', enabled: true },
    { id: 'contact', href: '/{lang}/contact', label_en: 'Contact', label_hy: 'Կապ', enabled: true }
  ]
})

const normalizeNavConfig = (value: unknown, lang: 'en' | 'hy'): NavConfig => {
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as NavConfig
      if (Array.isArray(parsed.links) && parsed.cta) {
        return parsed
      }
    } catch {}
  }
  if (value && typeof value === 'object') {
    const data = value as NavConfig
    if (Array.isArray(data.links) && data.cta) {
      return data
    }
  }
  return defaultConfig(lang)
}

export default function NavbarSettingsClient({
  dbConfig,
  dict,
  siteDicts
}: {
  dbConfig: SiteConfig | null
  dict: Dictionary
  siteDicts: { en: Dictionary; hy: Dictionary }
}) {
  const router = useRouter()
  const [activeLang, setActiveLang] = useState<'en' | 'hy'>('hy')
  const socialLinks = useMemo(() => parseSocialLinks(dbConfig?.social_links), [dbConfig?.social_links])
  const [navConfig, setNavConfig] = useState<NavConfig>(
    normalizeNavConfig(dbConfig?.navbar_config, 'hy')
  )
  const [isSaving, setIsSaving] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const s = dict.admin?.settings_navbar

  const normalizeLogoUrls = (value: unknown, fallback?: string | null) => {
    if (Array.isArray(value)) {
      return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, 3)
    }
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value)
        if (Array.isArray(parsed)) {
          return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, 3)
        }
      } catch {
        return value.trim().length > 0 ? [value.trim()] : []
      }
    }
    return fallback ? [fallback] : []
  }

  const logoUrls = normalizeLogoUrls(dbConfig?.logo_urls, dbConfig?.logo_url || null)

  const showToast = (type: 'success' | 'error', message: string) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, type, message }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000)
  }

  const handleLinkChange = (index: number, key: keyof NavLink, value: string | boolean) => {
    setNavConfig(prev => {
      const next = [...prev.links]
      next[index] = { ...next[index], [key]: value }
      return { ...prev, links: next }
    })
  }

  const moveLink = (index: number, direction: -1 | 1) => {
    setNavConfig(prev => {
      const next = [...prev.links]
      const target = next[index]
      const newIndex = index + direction
      if (!target || newIndex < 0 || newIndex >= next.length) return prev
      next.splice(index, 1)
      next.splice(newIndex, 0, target)
      return { ...prev, links: next }
    })
  }

  const handleSave = async () => {
    setIsSaving(true)
    const formData = new FormData()
    formData.set('navbar_config_json', JSON.stringify(navConfig))
    formData.set('site_name', dbConfig?.site_name || 'StudentBiz')
    formData.set('logo_url', dbConfig?.logo_url || '')
    formData.set('logo_urls_json', JSON.stringify(dbConfig?.logo_urls || []))
    formData.set('footer_config_json', JSON.stringify(dbConfig?.footer_config || null))
    formData.set('contact_email', dbConfig?.contact_email || 'info@studentbiz.am')
    formData.set('analytics_id', dbConfig?.analytics_id || '')
    formData.set('is_maintenance', String(!!dbConfig?.is_maintenance))
    formData.set('facebook', socialLinks.facebook)
    formData.set('instagram', socialLinks.instagram)
    formData.set('linkedin', socialLinks.linkedin)

    const result = await updateSiteConfig(formData)
    if (result?.success) {
      showToast('success', s?.saved || 'Navbar updated')
      router.refresh()
    } else {
      showToast('error', result?.error || s?.save_error || 'Save failed')
    }
    setIsSaving(false)
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
          <Eye size={16} /> {s?.preview || 'Preview'}
        </div>
          <div className="flex items-center gap-2">
            {(['hy', 'en'] as const).map(code => (
              <button
                key={code}
                onClick={() => setActiveLang(code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  activeLang === code ? 'bg-slate-900 text-white border-slate-900' : 'border-slate-200 text-slate-600'
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <Navbar
            preview
            dict={siteDicts[activeLang]}
            lang={activeLang}
            logoUrls={logoUrls}
            navConfig={navConfig}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">{s?.links_title || 'Links'}</h3>
            <div className="space-y-4">
              {navConfig.links.map((link, index) => (
                <div key={link.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-700">{link.id}</div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => moveLink(index, -1)}
                        className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                        aria-label={s?.move_up || 'Move up'}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLink(index, 1)}
                        className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                        aria-label={s?.move_down || 'Move down'}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <label className="text-xs font-semibold text-slate-600 flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={link.enabled}
                          onChange={(e) => handleLinkChange(index, 'enabled', e.target.checked)}
                        />
                        {s?.enabled || 'Enabled'}
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                      value={link.label_en}
                      onChange={(e) => handleLinkChange(index, 'label_en', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                      placeholder={s?.label_en || 'Label EN'}
                    />
                    <input
                      value={link.label_hy}
                      onChange={(e) => handleLinkChange(index, 'label_hy', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                      placeholder={s?.label_hy || 'Label HY'}
                    />
                    <input
                      value={link.href}
                      onChange={(e) => handleLinkChange(index, 'href', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                      placeholder={s?.href_label || '/{lang}/about'}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">{s?.cta_title || 'CTA button'}</h3>
            <div className="space-y-3">
              <input
                value={navConfig.cta.label_en}
                onChange={(e) => setNavConfig(prev => ({ ...prev, cta: { ...prev.cta, label_en: e.target.value } }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                placeholder={s?.label_en || 'Label EN'}
              />
              <input
                value={navConfig.cta.label_hy}
                onChange={(e) => setNavConfig(prev => ({ ...prev, cta: { ...prev.cta, label_hy: e.target.value } }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                placeholder={s?.label_hy || 'Label HY'}
              />
              <input
                value={navConfig.cta.href}
                onChange={(e) => setNavConfig(prev => ({ ...prev, cta: { ...prev.cta, href: e.target.value } }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                placeholder={s?.href_label || '/{lang}/apply'}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-8 py-3 rounded-xl bg-[#253894] text-white font-bold hover:shadow-xl transition disabled:opacity-70"
          >
          {isSaving ? (s?.saving || 'Saving...') : (s?.save || 'Save navbar')}
        </button>
      </div>
      </div>

      <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-md">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-lg backdrop-blur-md border animate-in slide-in-from-right ${
              toast.type === 'success'
                ? 'bg-green-50/90 border-green-200 text-green-800'
                : 'bg-red-50/90 border-red-200 text-red-800'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle size={20} className="flex-shrink-0" />
            ) : (
              <AlertCircle size={20} className="flex-shrink-0" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
