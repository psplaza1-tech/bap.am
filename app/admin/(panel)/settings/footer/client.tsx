"use client"

import { useMemo, useState } from 'react'
import type { SiteConfig } from '@prisma/client'
import { updateSiteConfig } from '@/app/admin/actions'
import { Mail, Share2, CheckCircle, AlertCircle, Eye, ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import ProfessionalFooter from '@/components/ProfessionalFooter'
import type { Dictionary } from '@/lib/types'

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

type FooterLink = {
  id: string
  href: string
  label_en: string
  label_hy: string
  enabled: boolean
}

type FooterContact = {
  id: string
  label_en: string
  label_hy: string
  value_en: string
  value_hy: string
  href: string
  enabled: boolean
}

type FooterColumn = {
  id: string
  title_en: string
  title_hy: string
  links: FooterLink[]
}

type FooterLegal = {
  copyright_en: string
  copyright_hy: string
  links: FooterLink[]
}

type FooterConfig = {
  intro_en: string
  intro_hy: string
  columns: FooterColumn[]
  contacts: FooterContact[]
  legal: FooterLegal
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

export default function FooterSettingsClient({
  dbConfig,
  dict
}: {
  dbConfig: SiteConfig | null
  dict: Dictionary
}) {
  const router = useRouter()
  const socialLinks = useMemo(() => parseSocialLinks(dbConfig?.social_links), [dbConfig?.social_links])
  const [activeLang, setActiveLang] = useState<'en' | 'hy'>('hy')
  const s = dict.admin?.settings_footer

  const [email, setEmail] = useState(dbConfig?.contact_email || 'info@studentbiz.am')
  const [facebook, setFacebook] = useState(socialLinks.facebook)
  const [instagram, setInstagram] = useState(socialLinks.instagram)
  const [linkedin, setLinkedin] = useState(socialLinks.linkedin)
  const [isSaving, setIsSaving] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])

  const defaultFooterConfig: FooterConfig = {
    intro_en: 'A national platform for student entrepreneurship, partnerships, and innovation. Structured programs, measurable outcomes, and a trusted ecosystem.',
    intro_hy: 'Ազգային հարթակ՝ ուսանողական ձեռներեցության, գործընկերությունների և նորարարության համար։',
    columns: [
      {
        id: 'platform',
        title_en: 'Platform',
        title_hy: 'Հարթակ',
        links: [
          { id: 'programs', href: '/{lang}/apply', label_en: 'Programs', label_hy: 'Ծրագրեր', enabled: true },
          { id: 'newsroom', href: '/{lang}/news', label_en: 'Newsroom', label_hy: 'Նորություններ', enabled: true },
          { id: 'security', href: '/{lang}/policy', label_en: 'Security', label_hy: 'Անվտանգություն', enabled: true }
        ]
      },
      {
        id: 'company',
        title_en: 'Company',
        title_hy: 'Կազմակերպություն',
        links: [
          { id: 'about', href: '/{lang}/about', label_en: 'About Us', label_hy: 'Մեր մասին', enabled: true },
          { id: 'contact', href: '/{lang}/contact', label_en: 'Contact', label_hy: 'Կապ', enabled: true },
          { id: 'careers', href: '/{lang}/contact', label_en: 'Careers', label_hy: 'Կարիերա', enabled: true }
        ]
      },
      {
        id: 'resources',
        title_en: 'Resources',
        title_hy: 'Ռեսուրսներ',
        links: [
          { id: 'docs', href: '/{lang}/news', label_en: 'Documentation', label_hy: 'Փաստաթղթեր', enabled: true },
          { id: 'support', href: '/{lang}/contact', label_en: 'Support', label_hy: 'Աջակցություն', enabled: true },
          { id: 'contact2', href: '/{lang}/contact', label_en: 'Contact', label_hy: 'Կապ', enabled: true }
        ]
      }
    ]
    ,
    contacts: [
      {
        id: 'email',
        label_en: 'Email',
        label_hy: 'Էլ․ հասցե',
        value_en: dbConfig?.contact_email || 'info@studentbiz.am',
        value_hy: dbConfig?.contact_email || 'info@studentbiz.am',
        href: `mailto:${dbConfig?.contact_email || 'info@studentbiz.am'}`,
        enabled: true
      },
      {
        id: 'phone',
        label_en: 'Phone',
        label_hy: 'Հեռախոս',
        value_en: '+374 (10) 555-555',
        value_hy: '+374 (10) 555-555',
        href: 'tel:+37410555555',
        enabled: true
      },
      {
        id: 'location',
        label_en: 'Location',
        label_hy: 'Հասցե',
        value_en: 'Yerevan, Armenia',
        value_hy: 'Երևան, Հայաստան',
        href: '/{lang}/contact',
        enabled: true
      }
    ],
    legal: {
      copyright_en: '(c) {year} StudentBiz Ecosystem. All rights reserved.',
      copyright_hy: '(c) {year} StudentBiz Ecosystem. Բոլոր իրավունքները պաշտպանված են։',
      links: [
        { id: 'privacy', href: '/{lang}/policy', label_en: 'Privacy Policy', label_hy: 'Գաղտնիության քաղաքականություն', enabled: true },
        { id: 'terms', href: '/{lang}/policy', label_en: 'Terms of Service', label_hy: 'Օգտագործման պայմաններ', enabled: true },
        { id: 'sitemap', href: '/{lang}', label_en: 'Sitemap', label_hy: 'Կայքի քարտեզ', enabled: true }
      ]
    }
  }

  const normalizeFooterConfig = (value: unknown): FooterConfig => {
    let parsed: Partial<FooterConfig> | null = null
    if (typeof value === 'string') {
      try {
        parsed = JSON.parse(value) as Partial<FooterConfig>
      } catch {
        parsed = null
      }
    } else if (value && typeof value === 'object') {
      parsed = value as Partial<FooterConfig>
    }
    const safe = parsed || {}
    const normalizeText = (value: unknown, fallback: string) => {
      if (typeof value === 'string' && value.trim().length > 0) return value
      return fallback
    }

    const mergeLinks = (links: FooterLink[] | undefined, defaults: FooterLink[]) => {
      if (!Array.isArray(links)) return defaults
      const merged = links.map((link) => {
        const fallback = defaults.find((item) => item.id === link.id)
        return {
          ...fallback,
          ...link,
          href: normalizeText(link.href, fallback?.href || ''),
          label_en: normalizeText(link.label_en, fallback?.label_en || ''),
          label_hy: normalizeText(link.label_hy, fallback?.label_hy || fallback?.label_en || ''),
          enabled: typeof link.enabled === 'boolean' ? link.enabled : fallback?.enabled ?? true
        }
      })
      const missing = defaults.filter((item) => !merged.some((link) => link.id === item.id))
      return [...merged, ...missing]
    }

    const mergeColumns = (columns: FooterColumn[] | undefined, defaults: FooterColumn[]) => {
      if (!Array.isArray(columns)) return defaults
      const merged = columns.map((column) => {
        const fallback = defaults.find((item) => item.id === column.id)
        return {
          ...fallback,
          ...column,
          title_en: normalizeText(column.title_en, fallback?.title_en || ''),
          title_hy: normalizeText(column.title_hy, fallback?.title_hy || fallback?.title_en || ''),
          links: mergeLinks(column.links, fallback?.links || [])
        }
      })
      const missing = defaults.filter((item) => !merged.some((col) => col.id === item.id))
      return [...merged, ...missing]
    }

    const mergeContacts = (contacts: FooterContact[] | undefined, defaults: FooterContact[]) => {
      if (!Array.isArray(contacts)) return defaults
      const merged = contacts.map((contact) => {
        const fallback = defaults.find((item) => item.id === contact.id)
        return {
          ...fallback,
          ...contact,
          label_en: normalizeText(contact.label_en, fallback?.label_en || ''),
          label_hy: normalizeText(contact.label_hy, fallback?.label_hy || fallback?.label_en || ''),
          value_en: normalizeText(contact.value_en, fallback?.value_en || ''),
          value_hy: normalizeText(contact.value_hy, fallback?.value_hy || fallback?.value_en || ''),
          href: normalizeText(contact.href, fallback?.href || ''),
          enabled: typeof contact.enabled === 'boolean' ? contact.enabled : fallback?.enabled ?? true
        }
      })
      const missing = defaults.filter((item) => !merged.some((contact) => contact.id === item.id))
      return [...merged, ...missing]
    }

    const legalLinks = mergeLinks(safe.legal?.links, defaultFooterConfig.legal.links)
    const legal: FooterLegal = {
      copyright_en: normalizeText(safe.legal?.copyright_en, defaultFooterConfig.legal.copyright_en),
      copyright_hy: normalizeText(safe.legal?.copyright_hy, defaultFooterConfig.legal.copyright_hy),
      links: legalLinks
    }

    return {
      intro_en: normalizeText(safe.intro_en, defaultFooterConfig.intro_en),
      intro_hy: normalizeText(safe.intro_hy, defaultFooterConfig.intro_hy),
      columns: mergeColumns(safe.columns, defaultFooterConfig.columns),
      contacts: mergeContacts(safe.contacts, defaultFooterConfig.contacts),
      legal
    }
  }

  const [footerConfig, setFooterConfig] = useState<FooterConfig>(() => normalizeFooterConfig(dbConfig?.footer_config))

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

  const handleSave = async () => {
    setIsSaving(true)
    const formData = new FormData()
    formData.set('site_name', dbConfig?.site_name || 'StudentBiz')
    formData.set('logo_url', dbConfig?.logo_url || '')
    formData.set('logo_urls_json', JSON.stringify(dbConfig?.logo_urls || []))
    formData.set('navbar_config_json', JSON.stringify(dbConfig?.navbar_config || null))
    formData.set('footer_config_json', JSON.stringify(footerConfig))
    formData.set('contact_email', email)
    formData.set('analytics_id', dbConfig?.analytics_id || '')
    formData.set('is_maintenance', String(!!dbConfig?.is_maintenance))
    formData.set('facebook', facebook)
    formData.set('instagram', instagram)
    formData.set('linkedin', linkedin)

    const result = await updateSiteConfig(formData)
    if (result?.success) {
      showToast('success', s?.saved || 'Footer updated')
      router.refresh()
    } else {
      showToast('error', result?.error || s?.save_error || 'Save failed')
    }
    setIsSaving(false)
  }

  const moveColumn = (index: number, direction: -1 | 1) => {
    setFooterConfig(prev => {
      const next = [...prev.columns]
      const target = next[index]
      const newIndex = index + direction
      if (!target || newIndex < 0 || newIndex >= next.length) return prev
      next.splice(index, 1)
      next.splice(newIndex, 0, target)
      return { ...prev, columns: next }
    })
  }

  const moveLink = (colIndex: number, linkIndex: number, direction: -1 | 1) => {
    setFooterConfig(prev => {
      const columns = [...prev.columns]
      const links = [...columns[colIndex].links]
      const target = links[linkIndex]
      const newIndex = linkIndex + direction
      if (!target || newIndex < 0 || newIndex >= links.length) return prev
      links.splice(linkIndex, 1)
      links.splice(newIndex, 0, target)
      columns[colIndex] = { ...columns[colIndex], links }
      return { ...prev, columns }
    })
  }

  const handleEmailChange = (nextEmail: string) => {
    setEmail(nextEmail)
    setFooterConfig(prev => {
      const index = prev.contacts.findIndex(contact => contact.id === 'email')
      if (index === -1) return prev
      const target = prev.contacts[index]
      const shouldSync = !target.value_en || target.value_en === email
      if (!shouldSync) return prev
      const updated = {
        ...target,
        value_en: nextEmail,
        value_hy: nextEmail,
        href: nextEmail ? `mailto:${nextEmail}` : target.href
      }
      const contacts = [...prev.contacts]
      contacts[index] = updated
      return { ...prev, contacts }
    })
  }

  const handleContactChange = (index: number, key: keyof FooterContact, value: string | boolean) => {
    setFooterConfig(prev => {
      const next = [...prev.contacts]
      next[index] = { ...next[index], [key]: value }
      return { ...prev, contacts: next }
    })
  }

  const moveContact = (index: number, direction: -1 | 1) => {
    setFooterConfig(prev => {
      const next = [...prev.contacts]
      const target = next[index]
      const newIndex = index + direction
      if (!target || newIndex < 0 || newIndex >= next.length) return prev
      next.splice(index, 1)
      next.splice(newIndex, 0, target)
      return { ...prev, contacts: next }
    })
  }

  const handleLegalLinkChange = (index: number, key: keyof FooterLink, value: string | boolean) => {
    setFooterConfig(prev => {
      const next = [...prev.legal.links]
      next[index] = { ...next[index], [key]: value }
      return { ...prev, legal: { ...prev.legal, links: next } }
    })
  }

  const moveLegalLink = (index: number, direction: -1 | 1) => {
    setFooterConfig(prev => {
      const next = [...prev.legal.links]
      const target = next[index]
      const newIndex = index + direction
      if (!target || newIndex < 0 || newIndex >= next.length) return prev
      next.splice(index, 1)
      next.splice(newIndex, 0, target)
      return { ...prev, legal: { ...prev.legal, links: next } }
    })
  }

  const addLegalLink = () => {
    setFooterConfig(prev => {
      const next = [
        ...prev.legal.links,
        {
          id: `link-${Math.random().toString(36).slice(2, 7)}`,
          href: '/{lang}/policy',
          label_en: 'New link',
          label_hy: 'Նոր հղում',
          enabled: true
        }
      ]
      return { ...prev, legal: { ...prev.legal, links: next } }
    })
  }

  const removeLegalLink = (index: number) => {
    setFooterConfig(prev => {
      const next = prev.legal.links.filter((_, i) => i !== index)
      return { ...prev, legal: { ...prev.legal, links: next } }
    })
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

        <div className="rounded-2xl border border-slate-200 overflow-hidden">
          <ProfessionalFooter
            logoUrls={logoUrls}
            footerConfig={footerConfig}
            contactEmail={email}
            socialLinks={{ facebook, instagram, linkedin }}
            langOverride={activeLang}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Mail size={18} className="text-[#253894]" />
              {s?.contact_email_label || 'Contact email'}
            </h3>
            <input
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#253894] outline-none transition"
              placeholder={s?.contact_email_placeholder || 'info@example.com'}
            />
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Share2 size={18} className="text-[#63A900]" />
              {s?.social_title || 'Social links'}
            </h3>
            <div className="space-y-3">
              <input
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#253894] outline-none transition"
                placeholder={s?.social_facebook_placeholder || 'Facebook URL'}
              />
              <input
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#253894] outline-none transition"
                placeholder={s?.social_instagram_placeholder || 'Instagram URL'}
              />
              <input
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#253894] outline-none transition"
                placeholder={s?.social_linkedin_placeholder || 'LinkedIn URL'}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-slate-900">{s?.intro_en_label || 'Intro (EN)'}</h3>
            <textarea
              value={footerConfig.intro_en}
              onChange={(e) => setFooterConfig(prev => ({ ...prev, intro_en: e.target.value }))}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#253894] outline-none transition"
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-slate-900">{s?.intro_hy_label || 'Intro (HY)'}</h3>
            <textarea
              value={footerConfig.intro_hy}
              onChange={(e) => setFooterConfig(prev => ({ ...prev, intro_hy: e.target.value }))}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#253894] outline-none transition"
            />
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-900">{s?.contacts_title || 'Contact blocks'}</h3>
          {footerConfig.contacts.map((contact, index) => (
            <div key={contact.id} className="border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-slate-700">{contact.id}</div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moveContact(index, -1)}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                    aria-label={s?.move_up || 'Move up'}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveContact(index, 1)}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                    aria-label={s?.move_down || 'Move down'}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <label className="text-xs font-semibold text-slate-600 flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={contact.enabled}
                      onChange={(e) => handleContactChange(index, 'enabled', e.target.checked)}
                    />
                    {s?.enabled || 'Enabled'}
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  value={contact.label_en}
                  onChange={(e) => handleContactChange(index, 'label_en', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  placeholder={s?.label_en || 'Label EN'}
                />
                <input
                  value={contact.label_hy}
                  onChange={(e) => handleContactChange(index, 'label_hy', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  placeholder={s?.label_hy || 'Label HY'}
                />
                <input
                  value={contact.value_en}
                  onChange={(e) => handleContactChange(index, 'value_en', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  placeholder={s?.value_en_label || 'Value EN'}
                />
                <input
                  value={contact.value_hy}
                  onChange={(e) => handleContactChange(index, 'value_hy', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  placeholder={s?.value_hy_label || 'Value HY'}
                />
              </div>

              <input
                value={contact.href}
                onChange={(e) => handleContactChange(index, 'href', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                placeholder={s?.href_label || 'Link URL'}
              />
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">{s?.legal_title || 'Legal & policy'}</h3>
            <button
              type="button"
              onClick={addLegalLink}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold border border-slate-200 hover:bg-slate-50"
            >
              <Plus size={14} /> {s?.add_link || 'Add link'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              value={footerConfig.legal.copyright_en}
              onChange={(e) => setFooterConfig(prev => ({ ...prev, legal: { ...prev.legal, copyright_en: e.target.value } }))}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              placeholder={s?.copyright_en_label || 'Copyright (EN)'}
            />
            <textarea
              value={footerConfig.legal.copyright_hy}
              onChange={(e) => setFooterConfig(prev => ({ ...prev, legal: { ...prev.legal, copyright_hy: e.target.value } }))}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              placeholder={s?.copyright_hy_label || 'Copyright (HY)'}
            />
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700">{s?.legal_links_title || 'Footer links'}</h4>
            {footerConfig.legal.links.map((link, index) => (
              <div key={link.id} className="border border-slate-200 rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">{link.id}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => moveLegalLink(index, -1)}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                      aria-label={s?.move_up || 'Move up'}
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLegalLink(index, 1)}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                      aria-label={s?.move_down || 'Move down'}
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLegalLink(index)}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-red-50 hover:border-red-200 text-red-500"
                      aria-label={s?.remove_link || 'Remove'}
                    >
                      <Trash2 size={12} />
                    </button>
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={link.enabled}
                        onChange={(e) => handleLegalLinkChange(index, 'enabled', e.target.checked)}
                      />
                      {s?.enabled || 'Enabled'}
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    value={link.label_en}
                    onChange={(e) => handleLegalLinkChange(index, 'label_en', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                    placeholder={s?.label_en || 'Label EN'}
                  />
                  <input
                    value={link.label_hy}
                    onChange={(e) => handleLegalLinkChange(index, 'label_hy', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                    placeholder={s?.label_hy || 'Label HY'}
                  />
                  <input
                    value={link.href}
                    onChange={(e) => handleLegalLinkChange(index, 'href', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                    placeholder={s?.href_label || '/{lang}/policy'}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-900">{s?.columns_title || 'Columns & links'}</h3>
          {footerConfig.columns.map((col, colIndex) => (
            <div key={col.id} className="border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-slate-700">{col.id}</div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moveColumn(colIndex, -1)}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                    aria-label={s?.move_up || 'Move up'}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveColumn(colIndex, 1)}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                    aria-label={s?.move_down || 'Move down'}
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  value={col.title_en}
                  onChange={(e) => {
                    const value = e.target.value
                    setFooterConfig(prev => {
                      const columns = [...prev.columns]
                      columns[colIndex] = { ...columns[colIndex], title_en: value }
                      return { ...prev, columns }
                    })
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  placeholder={s?.label_en || 'Title EN'}
                />
                <input
                  value={col.title_hy}
                  onChange={(e) => {
                    const value = e.target.value
                    setFooterConfig(prev => {
                      const columns = [...prev.columns]
                      columns[colIndex] = { ...columns[colIndex], title_hy: value }
                      return { ...prev, columns }
                    })
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  placeholder={s?.label_hy || 'Title HY'}
                />
              </div>

              <div className="space-y-3">
                {col.links.map((link, linkIndex) => (
                  <div key={link.id} className="border border-slate-200 rounded-lg p-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">{link.id}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => moveLink(colIndex, linkIndex, -1)}
                          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                          aria-label={s?.move_up || 'Move up'}
                        >
                          <ArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLink(colIndex, linkIndex, 1)}
                          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                          aria-label={s?.move_down || 'Move down'}
                        >
                          <ArrowDown size={12} />
                        </button>
                        <label className="text-xs font-semibold text-slate-600 flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={link.enabled}
                            onChange={(e) => {
                              const enabled = e.target.checked
                              setFooterConfig(prev => {
                                const columns = [...prev.columns]
                                const links = [...columns[colIndex].links]
                                links[linkIndex] = { ...links[linkIndex], enabled }
                                columns[colIndex] = { ...columns[colIndex], links }
                                return { ...prev, columns }
                              })
                            }}
                          />
                          {s?.enabled || 'Enabled'}
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        value={link.label_en}
                        onChange={(e) => {
                          const value = e.target.value
                          setFooterConfig(prev => {
                            const columns = [...prev.columns]
                            const links = [...columns[colIndex].links]
                            links[linkIndex] = { ...links[linkIndex], label_en: value }
                            columns[colIndex] = { ...columns[colIndex], links }
                            return { ...prev, columns }
                          })
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                        placeholder={s?.label_en || 'Label EN'}
                      />
                      <input
                        value={link.label_hy}
                        onChange={(e) => {
                          const value = e.target.value
                          setFooterConfig(prev => {
                            const columns = [...prev.columns]
                            const links = [...columns[colIndex].links]
                            links[linkIndex] = { ...links[linkIndex], label_hy: value }
                            columns[colIndex] = { ...columns[colIndex], links }
                            return { ...prev, columns }
                          })
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                        placeholder={s?.label_hy || 'Label HY'}
                      />
                      <input
                        value={link.href}
                        onChange={(e) => {
                          const value = e.target.value
                          setFooterConfig(prev => {
                            const columns = [...prev.columns]
                            const links = [...columns[colIndex].links]
                            links[linkIndex] = { ...links[linkIndex], href: value }
                            columns[colIndex] = { ...columns[colIndex], links }
                            return { ...prev, columns }
                          })
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                        placeholder={s?.href_label || '/{lang}/contact'}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-8 py-3 rounded-xl bg-[#253894] text-white font-bold hover:shadow-xl transition disabled:opacity-70"
          >
            {isSaving ? (s?.saving || 'Saving...') : (s?.save || 'Save footer')}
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
