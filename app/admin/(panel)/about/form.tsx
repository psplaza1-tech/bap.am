'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Save, Loader2, CheckCircle, AlertCircle, ExternalLink, Eye, Pencil } from 'lucide-react'
import { saveAboutDraft, publishAboutPage } from '@/app/admin/actions'
import RichTextEditor from '@/components/admin/RichTextEditor'
import type { Dictionary } from '@/lib/types'

type AboutFormData = {
  hero_title_en: string
  hero_subtitle_en: string
  hero_desc_en: string
  hero_title_hy: string
  hero_subtitle_hy: string
  hero_desc_hy: string
  story_title_en: string
  story_body_en: string
  story_title_hy: string
  story_body_hy: string
  mission_title_en: string
  mission_body_en: string
  mission_title_hy: string
  mission_body_hy: string
  vision_title_en: string
  vision_body_en: string
  vision_title_hy: string
  vision_body_hy: string
  values_title_en: string
  values_title_hy: string
  value_1_title_en: string
  value_1_body_en: string
  value_1_title_hy: string
  value_1_body_hy: string
  value_2_title_en: string
  value_2_body_en: string
  value_2_title_hy: string
  value_2_body_hy: string
  value_3_title_en: string
  value_3_body_en: string
  value_3_title_hy: string
  value_3_body_hy: string
  stat_1_value: string
  stat_1_label_en: string
  stat_1_label_hy: string
  stat_2_value: string
  stat_2_label_en: string
  stat_2_label_hy: string
  stat_3_value: string
  stat_3_label_en: string
  stat_3_label_hy: string
  cta_title_en: string
  cta_body_en: string
  cta_button_en: string
  cta_title_hy: string
  cta_body_hy: string
  cta_button_hy: string
}

type Toast = {
  id: string
  type: 'success' | 'error'
  message: string
}

export default function AboutForm({
  initialData,
  dict,
  publishedAt
}: {
  initialData: AboutFormData
  dict: Dictionary
  publishedAt?: string | null
}) {
  const t = dict?.admin?.about || {
    title: 'About Us',
    subtitle: 'Manage About page content',
    open_en: 'Open EN Page',
    open_hy: 'Open HY Page',
    save: 'Save Changes',
    hero: 'Hero',
    story: 'Story',
    mission: 'Mission',
    vision: 'Vision',
    values: 'Values',
    stats: 'Stats',
    cta: 'Call to Action',
    en: 'English',
    hy: 'Armenian'
  }

  const [formState, setFormState] = useState<AboutFormData>(initialData)
  const [isSaving, setIsSaving] = useState(false)
  const [previewLang, setPreviewLang] = useState<'en' | 'hy'>('en')
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = (type: 'success' | 'error', message: string) => {
    const id = Math.random().toString(36).substr(2, 9)
    const toast: Toast = { id, type, message }
    setToasts(prev => [...prev, toast])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }

  const setField = (name: keyof AboutFormData, value: string) => {
    setFormState((prev) => ({ ...prev, [name]: value }))
  }

  const buildFormData = () => {
    const fd = new FormData()
    Object.entries(formState).forEach(([key, value]) => {
      fd.set(key, value ?? '')
    })
    return fd
  }

  const handleSaveDraft = async () => {
    setIsSaving(true)
    try {
      const result = await saveAboutDraft(buildFormData())
      if (result?.success) {
        showToast('success', 'Draft saved')
      } else {
        showToast('error', result?.error || 'Failed to save draft')
      }
    } catch (error) {
      console.error('About draft error:', error)
      showToast('error', 'Critical error while saving')
    } finally {
      setIsSaving(false)
    }
  }

  const handlePublish = async () => {
    setIsSaving(true)
    try {
      const result = await publishAboutPage(buildFormData())
      if (result?.success) {
        showToast('success', 'About page published')
      } else {
        showToast('error', result?.error || 'Failed to publish')
      }
    } catch (error) {
      console.error('About publish error:', error)
      showToast('error', 'Critical error while publishing')
    } finally {
      setIsSaving(false)
    }
  }

  const previewData = useMemo(() => {
    const pick = (enKey: keyof AboutFormData, hyKey: keyof AboutFormData) =>
      previewLang === 'hy' ? formState[hyKey] : formState[enKey]

    return {
      heroTitle: pick('hero_title_en', 'hero_title_hy'),
      heroSubtitle: pick('hero_subtitle_en', 'hero_subtitle_hy'),
      heroDesc: pick('hero_desc_en', 'hero_desc_hy'),
      storyTitle: pick('story_title_en', 'story_title_hy'),
      storyBody: pick('story_body_en', 'story_body_hy'),
      missionTitle: pick('mission_title_en', 'mission_title_hy'),
      missionBody: pick('mission_body_en', 'mission_body_hy'),
      visionTitle: pick('vision_title_en', 'vision_title_hy'),
      visionBody: pick('vision_body_en', 'vision_body_hy'),
      valuesTitle: pick('values_title_en', 'values_title_hy'),
      valueCards: [
        {
          title: pick('value_1_title_en', 'value_1_title_hy'),
          body: pick('value_1_body_en', 'value_1_body_hy')
        },
        {
          title: pick('value_2_title_en', 'value_2_title_hy'),
          body: pick('value_2_body_en', 'value_2_body_hy')
        },
        {
          title: pick('value_3_title_en', 'value_3_title_hy'),
          body: pick('value_3_body_en', 'value_3_body_hy')
        }
      ],
      stats: [
        {
          value: formState.stat_1_value,
          label: pick('stat_1_label_en', 'stat_1_label_hy')
        },
        {
          value: formState.stat_2_value,
          label: pick('stat_2_label_en', 'stat_2_label_hy')
        },
        {
          value: formState.stat_3_value,
          label: pick('stat_3_label_en', 'stat_3_label_hy')
        }
      ],
      ctaTitle: pick('cta_title_en', 'cta_title_hy'),
      ctaBody: pick('cta_body_en', 'cta_body_hy'),
      ctaButton: pick('cta_button_en', 'cta_button_hy')
    }
  }, [formState, previewLang])

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">{t.title}</h1>
          <p className="text-sm text-slate-500">{t.subtitle}</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/en/about"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold uppercase tracking-wider hover:border-slate-300 hover:text-slate-900"
          >
            {t.open_en} <ExternalLink size={14} />
          </Link>
          <Link
            href="/hy/about"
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.story} - {t.en}</h3>
            <input name="story_title_en" value={formState.story_title_en} onChange={(e) => setField('story_title_en', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
            <RichTextEditor name="story_body_en" value={formState.story_body_en} onChange={(value) => setField('story_body_en', value)} />
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.story} - {t.hy}</h3>
            <input name="story_title_hy" value={formState.story_title_hy} onChange={(e) => setField('story_title_hy', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
            <RichTextEditor name="story_body_hy" value={formState.story_body_hy} onChange={(value) => setField('story_body_hy', value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.mission} - {t.en}</h3>
            <input name="mission_title_en" value={formState.mission_title_en} onChange={(e) => setField('mission_title_en', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
            <RichTextEditor name="mission_body_en" value={formState.mission_body_en} onChange={(value) => setField('mission_body_en', value)} />
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.mission} - {t.hy}</h3>
            <input name="mission_title_hy" value={formState.mission_title_hy} onChange={(e) => setField('mission_title_hy', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
            <RichTextEditor name="mission_body_hy" value={formState.mission_body_hy} onChange={(value) => setField('mission_body_hy', value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.vision} - {t.en}</h3>
            <input name="vision_title_en" value={formState.vision_title_en} onChange={(e) => setField('vision_title_en', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
            <RichTextEditor name="vision_body_en" value={formState.vision_body_en} onChange={(value) => setField('vision_body_en', value)} />
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.vision} - {t.hy}</h3>
            <input name="vision_title_hy" value={formState.vision_title_hy} onChange={(e) => setField('vision_title_hy', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
            <RichTextEditor name="vision_body_hy" value={formState.vision_body_hy} onChange={(value) => setField('vision_body_hy', value)} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.values} - {t.en}</h3>
              <input name="values_title_en" value={formState.values_title_en} onChange={(e) => setField('values_title_en', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.values} - {t.hy}</h3>
              <input name="values_title_hy" value={formState.values_title_hy} onChange={(e) => setField('values_title_hy', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
            </div>
          </div>

          {[1, 2, 3].map((index) => (
            <div key={index} className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-slate-100 pt-6">
              <div className="space-y-3">
                <input name={`value_${index}_title_en`} value={formState[`value_${index}_title_en` as keyof AboutFormData] as string} onChange={(e) => setField(`value_${index}_title_en` as keyof AboutFormData, e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
                <RichTextEditor name={`value_${index}_body_en`} value={formState[`value_${index}_body_en` as keyof AboutFormData] as string} onChange={(value) => setField(`value_${index}_body_en` as keyof AboutFormData, value)} />
              </div>
              <div className="space-y-3">
                <input name={`value_${index}_title_hy`} value={formState[`value_${index}_title_hy` as keyof AboutFormData] as string} onChange={(e) => setField(`value_${index}_title_hy` as keyof AboutFormData, e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
                <RichTextEditor name={`value_${index}_body_hy`} value={formState[`value_${index}_body_hy` as keyof AboutFormData] as string} onChange={(value) => setField(`value_${index}_body_hy` as keyof AboutFormData, value)} />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.stats}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <input name={`stat_${i}_value`} value={formState[`stat_${i}_value` as keyof AboutFormData] as string} onChange={(e) => setField(`stat_${i}_value` as keyof AboutFormData, e.target.value)} className="w-full p-2 border rounded text-center font-black text-xl text-[#253894]" />
                <input name={`stat_${i}_label_en`} value={formState[`stat_${i}_label_en` as keyof AboutFormData] as string} onChange={(e) => setField(`stat_${i}_label_en` as keyof AboutFormData, e.target.value)} className="w-full p-2 border rounded text-xs text-center" />
                <input name={`stat_${i}_label_hy`} value={formState[`stat_${i}_label_hy` as keyof AboutFormData] as string} onChange={(e) => setField(`stat_${i}_label_hy` as keyof AboutFormData, e.target.value)} className="w-full p-2 border rounded text-xs text-center" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.cta} - {t.en}</h3>
            <input name="cta_title_en" value={formState.cta_title_en} onChange={(e) => setField('cta_title_en', e.target.value)} className="w-full p-3 border rounded-xl font-bold" />
            <RichTextEditor name="cta_body_en" value={formState.cta_body_en} onChange={(value) => setField('cta_body_en', value)} />
            <input name="cta_button_en" value={formState.cta_button_en} onChange={(e) => setField('cta_button_en', e.target.value)} className="w-full p-3 border rounded-xl" />
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">{t.cta} - {t.hy}</h3>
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
          </div>

          <div className="rounded-2xl border border-slate-100 p-4">
            <h3 className="text-lg font-black text-slate-900">{previewData.storyTitle}</h3>
            <div className="rich-content text-sm text-slate-600 mt-2" dangerouslySetInnerHTML={{ __html: previewData.storyBody }} />
          </div>

          <div className="rounded-2xl border border-slate-100 p-4">
            <h3 className="text-sm font-black text-slate-900">{previewData.missionTitle}</h3>
            <div className="rich-content text-sm text-slate-600 mt-2" dangerouslySetInnerHTML={{ __html: previewData.missionBody }} />
          </div>

          <div className="rounded-2xl border border-slate-100 p-4">
            <h3 className="text-sm font-black text-slate-900">{previewData.visionTitle}</h3>
            <div className="rich-content text-sm text-slate-600 mt-2" dangerouslySetInnerHTML={{ __html: previewData.visionBody }} />
          </div>

          <div className="rounded-2xl border border-slate-100 p-4">
            <h3 className="text-sm font-black text-slate-900">{previewData.valuesTitle}</h3>
            <div className="space-y-3 mt-3">
              {previewData.valueCards.map((card) => (
                <div key={card.title} className="rounded-xl border border-slate-100 p-3 bg-white">
                  <h4 className="text-sm font-black text-slate-800">{card.title}</h4>
                  <div className="rich-content text-xs text-slate-600 mt-2" dangerouslySetInnerHTML={{ __html: card.body }} />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 p-4">
            <div className="grid grid-cols-3 gap-2">
              {previewData.stats.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-100 p-2 text-center">
                  <div className="text-lg font-black text-[#253894]">{stat.value}</div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 p-4 bg-slate-900 text-white">
            <h3 className="text-lg font-black">{previewData.ctaTitle}</h3>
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
