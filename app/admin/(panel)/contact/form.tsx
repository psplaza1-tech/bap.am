'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Save, Loader2, CheckCircle, AlertCircle, ExternalLink, Eye, Pencil, Phone, Mail, MapPin, Clock } from 'lucide-react'
import { saveContactDraft, publishContactPage } from '@/app/admin/actions'
import RichTextEditor from '@/components/admin/RichTextEditor'
import type { Dictionary } from '@/lib/types'

type ContactFormData = {
  hero_title_en: string
  hero_subtitle_en: string
  hero_desc_en: string
  hero_title_hy: string
  hero_subtitle_hy: string
  hero_desc_hy: string
  hero_cta_primary_label_en: string
  hero_cta_primary_label_hy: string
  hero_cta_primary_href: string
  hero_cta_secondary_label_en: string
  hero_cta_secondary_label_hy: string
  hero_cta_secondary_href: string
  contact_title_en: string
  contact_desc_en: string
  contact_title_hy: string
  contact_desc_hy: string
  label_phone_en: string
  label_phone_hy: string
  label_email_en: string
  label_email_hy: string
  label_address_en: string
  label_address_hy: string
  label_hours_en: string
  label_hours_hy: string
  label_map_en: string
  label_map_hy: string
  address_en: string
  address_hy: string
  hours_title_en: string
  hours_desc_en: string
  hours_title_hy: string
  hours_desc_hy: string
  phone_primary: string
  phone_secondary: string
  email_primary: string
  email_secondary: string
  map_embed_url: string
  map_link_url: string
  map_link_label_en: string
  map_link_label_hy: string
  map_placeholder_en: string
  map_placeholder_hy: string
  cta_title_en: string
  cta_body_en: string
  cta_button_en: string
  cta_button_href: string
  cta_kicker_en: string
  cta_title_hy: string
  cta_body_hy: string
  cta_button_hy: string
  cta_kicker_hy: string
}

type Toast = {
  id: string
  type: 'success' | 'error'
  message: string
}

export default function ContactForm({
  initialData,
  dict,
  publishedAt
}: {
  initialData: ContactFormData
  dict: Dictionary
  publishedAt?: string | null
}) {
  const t = dict?.admin?.contact || {
    title: 'Contact',
    subtitle: 'Manage Contact page details',
    open_en: 'Open EN Page',
    open_hy: 'Open HY Page',
    hero: 'Hero',
    hero_cta: 'Hero CTAs',
    contact: 'Contact Info',
    labels: 'Labels',
    address: 'Address',
    hours: 'Office Hours',
    direct: 'Direct Contacts',
    map: 'Map Embed',
    cta: 'Call to Action',
    en: 'English',
    hy: 'Armenian',
    save_draft: 'Save Draft',
    publish: 'Publish',
    preview: 'Preview',
    phone_primary: 'Primary phone',
    phone_secondary: 'Secondary phone',
    email_primary: 'Primary email',
    email_secondary: 'Secondary email',
    map_placeholder: 'Paste Google Maps embed URL',
    map_link: 'Map Link URL',
    map_link_label_en: 'Map link label (EN)',
    map_link_label_hy: 'Map link label (HY)',
    map_placeholder_en: 'Map placeholder (EN)',
    map_placeholder_hy: 'Map placeholder (HY)',
    hero_primary_label_en: 'Primary button label (EN)',
    hero_primary_label_hy: 'Primary button label (HY)',
    hero_secondary_label_en: 'Secondary button label (EN)',
    hero_secondary_label_hy: 'Secondary button label (HY)',
    hero_primary_href: 'Primary button link',
    hero_secondary_href: 'Secondary button link',
    label_phone_en: 'Phone label (EN)',
    label_phone_hy: 'Phone label (HY)',
    label_email_en: 'Email label (EN)',
    label_email_hy: 'Email label (HY)',
    label_address_en: 'Address label (EN)',
    label_address_hy: 'Address label (HY)',
    label_hours_en: 'Hours label (EN)',
    label_hours_hy: 'Hours label (HY)',
    label_map_en: 'Map label (EN)',
    label_map_hy: 'Map label (HY)',
    cta_kicker_en: 'CTA kicker (EN)',
    cta_kicker_hy: 'CTA kicker (HY)',
    cta_button_href: 'CTA button link'
  }

  const labels = dict?.contact?.labels || {
    phone: 'Phone',
    email: 'Email',
    address: 'Address',
    hours: 'Office Hours',
    map: 'Find us'
  }

  const [formState, setFormState] = useState<ContactFormData>(initialData)
  const [isSaving, setIsSaving] = useState(false)
  const [previewLang, setPreviewLang] = useState<'en' | 'hy'>('en')
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = (type: 'success' | 'error', message: string) => {
    const id = Math.random().toString(36).slice(2, 9)
    const toast: Toast = { id, type, message }
    setToasts(prev => [...prev, toast])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }

  const setField = (name: keyof ContactFormData, value: string) => {
    setFormState((prev) => ({ ...prev, [name]: value }))
  }

  const buildFormData = () => {
    const fd = new FormData()
    Object.entries(formState).forEach(([key, value]) => {
      fd.set(key, value ?? '')
    })
    return fd
  }

  const safeMapUrl = (value: string) => {
    if (!value) return ''
    let raw = value.trim()
    if (!raw) return ''
    if (raw.includes('<iframe')) {
      const match = raw.match(/src=["']([^"']+)["']/i)
      if (match?.[1]) raw = match[1]
    }
    if (raw.startsWith('//')) raw = `https:${raw}`
    if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`
    try {
      const url = new URL(raw)
      if (!['http:', 'https:'].includes(url.protocol)) return ''
      return url.toString()
    } catch {
      return ''
    }
  }

  const handleSaveDraft = async () => {
    if (!formState.hero_title_en || !formState.hero_title_hy || !formState.phone_primary || !formState.email_primary) {
      showToast('error', 'Please fill required fields')
      return
    }
    setIsSaving(true)
    try {
      const result = await saveContactDraft(buildFormData())
      if (result?.success) {
        showToast('success', 'Draft saved')
      } else {
        showToast('error', result?.error || 'Failed to save draft')
      }
    } catch (error) {
      console.error('Contact draft error:', error)
      showToast('error', 'Critical error while saving')
    } finally {
      setIsSaving(false)
    }
  }

  const handlePublish = async () => {
    if (!formState.hero_title_en || !formState.hero_title_hy || !formState.phone_primary || !formState.email_primary) {
      showToast('error', 'Please fill required fields')
      return
    }
    setIsSaving(true)
    try {
      const result = await publishContactPage(buildFormData())
      if (result?.success) {
        showToast('success', 'Contact page published')
      } else {
        showToast('error', result?.error || 'Failed to publish')
      }
    } catch (error) {
      console.error('Contact publish error:', error)
      showToast('error', 'Critical error while publishing')
    } finally {
      setIsSaving(false)
    }
  }

  const previewData = useMemo(() => {
    const pick = (enKey: keyof ContactFormData, hyKey: keyof ContactFormData) =>
      previewLang === 'hy' ? formState[hyKey] : formState[enKey]

    return {
      heroTitle: pick('hero_title_en', 'hero_title_hy'),
      heroSubtitle: pick('hero_subtitle_en', 'hero_subtitle_hy'),
      heroDesc: pick('hero_desc_en', 'hero_desc_hy'),
      heroPrimaryLabel: pick('hero_cta_primary_label_en', 'hero_cta_primary_label_hy'),
      heroSecondaryLabel: pick('hero_cta_secondary_label_en', 'hero_cta_secondary_label_hy'),
      contactTitle: pick('contact_title_en', 'contact_title_hy'),
      contactDesc: pick('contact_desc_en', 'contact_desc_hy'),
      address: pick('address_en', 'address_hy'),
      hoursTitle: pick('hours_title_en', 'hours_title_hy'),
      hoursDesc: pick('hours_desc_en', 'hours_desc_hy'),
      labelPhone: pick('label_phone_en', 'label_phone_hy'),
      labelEmail: pick('label_email_en', 'label_email_hy'),
      labelAddress: pick('label_address_en', 'label_address_hy'),
      labelHours: pick('label_hours_en', 'label_hours_hy'),
      labelMap: pick('label_map_en', 'label_map_hy'),
      mapLinkLabel: pick('map_link_label_en', 'map_link_label_hy'),
      mapPlaceholder: pick('map_placeholder_en', 'map_placeholder_hy'),
      ctaTitle: pick('cta_title_en', 'cta_title_hy'),
      ctaBody: pick('cta_body_en', 'cta_body_hy'),
      ctaButton: pick('cta_button_en', 'cta_button_hy'),
      ctaKicker: pick('cta_kicker_en', 'cta_kicker_hy')
    }
  }, [formState, previewLang])

  const previewLabels = {
    phone: previewData.labelPhone || labels.phone,
    email: previewData.labelEmail || labels.email,
    address: previewData.labelAddress || labels.address,
    hours: previewData.labelHours || labels.hours,
    map: previewData.labelMap || labels.map
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">{t.title}</h1>
          <p className="text-sm text-slate-500">{t.subtitle}</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/en/contact"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold uppercase tracking-wider hover:border-slate-300 hover:text-slate-900"
          >
            {t.open_en} <ExternalLink size={14} />
          </Link>
          <Link
            href="/hy/contact"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold uppercase tracking-wider hover:border-slate-300 hover:text-slate-900"
          >
            {t.open_hy} <ExternalLink size={14} />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)] gap-8">
        <form className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.hero} - {t.en}</h3>
              <input name="hero_title_en" value={formState.hero_title_en} onChange={(e) => setField('hero_title_en', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
              <input name="hero_subtitle_en" value={formState.hero_subtitle_en} onChange={(e) => setField('hero_subtitle_en', e.target.value)} className="w-full p-3 border rounded-xl" />
              <RichTextEditor name="hero_desc_en" value={formState.hero_desc_en} onChange={(value) => setField('hero_desc_en', value)} />
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.hero} - {t.hy}</h3>
              <input name="hero_title_hy" value={formState.hero_title_hy} onChange={(e) => setField('hero_title_hy', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
              <input name="hero_subtitle_hy" value={formState.hero_subtitle_hy} onChange={(e) => setField('hero_subtitle_hy', e.target.value)} className="w-full p-3 border rounded-xl" />
              <RichTextEditor name="hero_desc_hy" value={formState.hero_desc_hy} onChange={(value) => setField('hero_desc_hy', value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.hero_cta || 'Hero CTAs'} - {t.en}</h3>
              <input
                name="hero_cta_primary_label_en"
                value={formState.hero_cta_primary_label_en}
                onChange={(e) => setField('hero_cta_primary_label_en', e.target.value)}
                className="w-full p-3 border rounded-xl font-bold"
                placeholder={t.hero_primary_label_en}
              />
              <input
                name="hero_cta_secondary_label_en"
                value={formState.hero_cta_secondary_label_en}
                onChange={(e) => setField('hero_cta_secondary_label_en', e.target.value)}
                className="w-full p-3 border rounded-xl"
                placeholder={t.hero_secondary_label_en}
              />
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.hero_cta || 'Hero CTAs'} - {t.hy}</h3>
              <input
                name="hero_cta_primary_label_hy"
                value={formState.hero_cta_primary_label_hy}
                onChange={(e) => setField('hero_cta_primary_label_hy', e.target.value)}
                className="w-full p-3 border rounded-xl font-bold"
                placeholder={t.hero_primary_label_hy}
              />
              <input
                name="hero_cta_secondary_label_hy"
                value={formState.hero_cta_secondary_label_hy}
                onChange={(e) => setField('hero_cta_secondary_label_hy', e.target.value)}
                className="w-full p-3 border rounded-xl"
                placeholder={t.hero_secondary_label_hy}
              />
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.hero_cta || 'Hero CTAs'} - Links</h3>
              <input
                name="hero_cta_primary_href"
                value={formState.hero_cta_primary_href}
                onChange={(e) => setField('hero_cta_primary_href', e.target.value)}
                className="w-full p-3 border rounded-xl"
                placeholder={t.hero_primary_href}
              />
              <input
                name="hero_cta_secondary_href"
                value={formState.hero_cta_secondary_href}
                onChange={(e) => setField('hero_cta_secondary_href', e.target.value)}
                className="w-full p-3 border rounded-xl"
                placeholder={t.hero_secondary_href}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.contact} - {t.en}</h3>
              <input name="contact_title_en" value={formState.contact_title_en} onChange={(e) => setField('contact_title_en', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
              <RichTextEditor name="contact_desc_en" value={formState.contact_desc_en} onChange={(value) => setField('contact_desc_en', value)} />
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.contact} - {t.hy}</h3>
              <input name="contact_title_hy" value={formState.contact_title_hy} onChange={(e) => setField('contact_title_hy', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
              <RichTextEditor name="contact_desc_hy" value={formState.contact_desc_hy} onChange={(value) => setField('contact_desc_hy', value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.labels || 'Labels'} - {t.en}</h3>
              <input name="label_phone_en" value={formState.label_phone_en} onChange={(e) => setField('label_phone_en', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_phone_en} />
              <input name="label_email_en" value={formState.label_email_en} onChange={(e) => setField('label_email_en', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_email_en} />
              <input name="label_address_en" value={formState.label_address_en} onChange={(e) => setField('label_address_en', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_address_en} />
              <input name="label_hours_en" value={formState.label_hours_en} onChange={(e) => setField('label_hours_en', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_hours_en} />
              <input name="label_map_en" value={formState.label_map_en} onChange={(e) => setField('label_map_en', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_map_en} />
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.labels || 'Labels'} - {t.hy}</h3>
              <input name="label_phone_hy" value={formState.label_phone_hy} onChange={(e) => setField('label_phone_hy', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_phone_hy} />
              <input name="label_email_hy" value={formState.label_email_hy} onChange={(e) => setField('label_email_hy', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_email_hy} />
              <input name="label_address_hy" value={formState.label_address_hy} onChange={(e) => setField('label_address_hy', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_address_hy} />
              <input name="label_hours_hy" value={formState.label_hours_hy} onChange={(e) => setField('label_hours_hy', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_hours_hy} />
              <input name="label_map_hy" value={formState.label_map_hy} onChange={(e) => setField('label_map_hy', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.label_map_hy} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.address} - {t.en}</h3>
              <RichTextEditor name="address_en" value={formState.address_en} onChange={(value) => setField('address_en', value)} />
            </div>
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.address} - {t.hy}</h3>
              <RichTextEditor name="address_hy" value={formState.address_hy} onChange={(value) => setField('address_hy', value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.hours} - {t.en}</h3>
              <input name="hours_title_en" value={formState.hours_title_en} onChange={(e) => setField('hours_title_en', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
              <RichTextEditor name="hours_desc_en" value={formState.hours_desc_en} onChange={(value) => setField('hours_desc_en', value)} />
            </div>
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.hours} - {t.hy}</h3>
              <input name="hours_title_hy" value={formState.hours_title_hy} onChange={(e) => setField('hours_title_hy', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
              <RichTextEditor name="hours_desc_hy" value={formState.hours_desc_hy} onChange={(value) => setField('hours_desc_hy', value)} />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.direct}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input name="phone_primary" value={formState.phone_primary} onChange={(e) => setField('phone_primary', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.phone_primary} />
              <input name="phone_secondary" value={formState.phone_secondary} onChange={(e) => setField('phone_secondary', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.phone_secondary} />
              <input name="email_primary" value={formState.email_primary} onChange={(e) => setField('email_primary', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.email_primary} />
              <input name="email_secondary" value={formState.email_secondary} onChange={(e) => setField('email_secondary', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.email_secondary} />
            </div>
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">{t.map}</h4>
              <input name="map_embed_url" value={formState.map_embed_url} onChange={(e) => setField('map_embed_url', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.map_placeholder} />
              <input name="map_link_url" value={formState.map_link_url} onChange={(e) => setField('map_link_url', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.map_link} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="map_link_label_en" value={formState.map_link_label_en} onChange={(e) => setField('map_link_label_en', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.map_link_label_en} />
                <input name="map_link_label_hy" value={formState.map_link_label_hy} onChange={(e) => setField('map_link_label_hy', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.map_link_label_hy} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="map_placeholder_en" value={formState.map_placeholder_en} onChange={(e) => setField('map_placeholder_en', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.map_placeholder_en} />
                <input name="map_placeholder_hy" value={formState.map_placeholder_hy} onChange={(e) => setField('map_placeholder_hy', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.map_placeholder_hy} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.cta} - {t.en}</h3>
              <input name="cta_kicker_en" value={formState.cta_kicker_en} onChange={(e) => setField('cta_kicker_en', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.cta_kicker_en} />
              <input name="cta_title_en" value={formState.cta_title_en} onChange={(e) => setField('cta_title_en', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
              <RichTextEditor name="cta_body_en" value={formState.cta_body_en} onChange={(value) => setField('cta_body_en', value)} />
              <input name="cta_button_en" value={formState.cta_button_en} onChange={(e) => setField('cta_button_en', e.target.value)} className="w-full p-3 border rounded-xl" />
              <input name="cta_button_href" value={formState.cta_button_href} onChange={(e) => setField('cta_button_href', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.cta_button_href} />
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.cta} - {t.hy}</h3>
              <input name="cta_kicker_hy" value={formState.cta_kicker_hy} onChange={(e) => setField('cta_kicker_hy', e.target.value)} className="w-full p-3 border rounded-xl" placeholder={t.cta_kicker_hy} />
              <input name="cta_title_hy" value={formState.cta_title_hy} onChange={(e) => setField('cta_title_hy', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
              <RichTextEditor name="cta_body_hy" value={formState.cta_body_hy} onChange={(value) => setField('cta_body_hy', value)} />
              <input name="cta_button_hy" value={formState.cta_button_hy} onChange={(e) => setField('cta_button_hy', e.target.value)} className="w-full p-3 border rounded-xl" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={isSaving}
              className="flex-1 bg-white border border-slate-200 disabled:opacity-70 disabled:cursor-not-allowed text-slate-800 font-black py-4 rounded-2xl shadow-sm hover:border-slate-300 transition flex items-center justify-center gap-2"
            >
              {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Pencil size={18} />}
              {t.save_draft || 'Save Draft'}
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isSaving}
              className="flex-1 bg-[#253894] disabled:opacity-70 disabled:cursor-not-allowed text-white font-black py-4 rounded-2xl shadow-lg hover:bg-[#1a2b7a] transition flex items-center justify-center gap-2"
            >
              {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              {t.publish || 'Publish'}
            </button>
          </div>
        </form>

        <div className="xl:sticky xl:top-24 h-fit bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-slate-500">
              <Eye size={14} /> {t.preview || 'Preview'}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewLang('en')}
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${
                  previewLang === 'en' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang('hy')}
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${
                  previewLang === 'hy' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                HY
              </button>
            </div>
          </div>
          <div className="p-4 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
            <div className="rounded-2xl border border-slate-100 p-4 bg-slate-50">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#63A900]">{previewData.heroSubtitle}</p>
              <h2 className="text-2xl font-black text-slate-900 mt-2">{previewData.heroTitle}</h2>
              <div className="rich-content text-sm text-slate-600 mt-3" dangerouslySetInnerHTML={{ __html: previewData.heroDesc }} />
              <div className="flex flex-wrap gap-2 mt-4">
                <span className="inline-flex px-3 py-1 rounded-full bg-[#253894] text-white text-[10px] font-black uppercase tracking-[0.2em]">
                  {previewData.heroPrimaryLabel}
                </span>
                {previewData.heroSecondaryLabel && (
                  <span className="inline-flex px-3 py-1 rounded-full border border-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">
                    {previewData.heroSecondaryLabel}
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 p-4">
              <h3 className="text-lg font-black text-slate-900">{previewData.contactTitle}</h3>
              <div className="rich-content text-sm text-slate-600 mt-2" dangerouslySetInnerHTML={{ __html: previewData.contactDesc }} />
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                <div className="flex items-start gap-2">
                  <Phone size={16} className="text-slate-500 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{previewLabels.phone}</p>
                    <p className="font-semibold">{formState.phone_primary}</p>
                    {formState.phone_secondary && <p className="text-sm text-slate-500">{formState.phone_secondary}</p>}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail size={16} className="text-slate-500 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{previewLabels.email}</p>
                    <p className="font-semibold">{formState.email_primary}</p>
                    {formState.email_secondary && <p className="text-sm text-slate-500">{formState.email_secondary}</p>}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin size={16} className="text-slate-500 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{previewLabels.address}</p>
                    <div className="rich-content text-sm text-slate-600 mt-1" dangerouslySetInnerHTML={{ __html: previewData.address }} />
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock size={16} className="text-slate-500 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{previewLabels.hours}</p>
                    <p className="text-sm font-semibold text-slate-700 mt-1">{previewData.hoursTitle}</p>
                    <div className="rich-content text-sm text-slate-600 mt-1" dangerouslySetInnerHTML={{ __html: previewData.hoursDesc }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{previewLabels.map}</p>
              <div className="mt-3 aspect-[4/3] rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center text-xs text-slate-400">
                {safeMapUrl(formState.map_embed_url) ? 'Map enabled' : (previewData.mapPlaceholder || 'Map disabled')}
              </div>
              {previewData.mapLinkLabel && (
                <div className="mt-3 text-[10px] font-black uppercase tracking-[0.2em] text-[#253894]">
                  {previewData.mapLinkLabel}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-100 p-4 bg-slate-900 text-white">
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">{previewData.ctaKicker}</p>
              <h3 className="text-lg font-black mt-2">{previewData.ctaTitle}</h3>
              <div className="rich-content text-sm text-white/80 mt-2" dangerouslySetInnerHTML={{ __html: previewData.ctaBody }} />
              <div className="mt-3 inline-flex px-4 py-2 bg-white text-slate-900 rounded-full text-xs font-black uppercase tracking-[0.2em]">
                {previewData.ctaButton}
              </div>
            </div>
            {publishedAt && (
              <div className="text-[11px] text-slate-400 text-center">
                {t.publish || 'Publish'}ed: {publishedAt}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-md">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-lg backdrop-blur-md border ${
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
