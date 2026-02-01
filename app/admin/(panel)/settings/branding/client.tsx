"use client"

import { useMemo, useState } from 'react'
import { Upload, X, Loader2, CheckCircle, AlertCircle, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'
import type { SiteConfig } from '@prisma/client'
import { updateSiteConfig, uploadSiteLogo } from '@/app/admin/actions'
import { useRouter } from 'next/navigation'
import type { Dictionary } from '@/lib/types'

type Toast = {
  id: string
  type: 'success' | 'error'
  message: string
}

type SocialLinks = {
  facebook: string
  instagram: string
  linkedin: string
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

export default function BrandingSettingsClient({
  dbConfig,
  dict
}: {
  dbConfig: SiteConfig | null
  dict: Dictionary
}) {
  const router = useRouter()
  const s = dict.admin?.settings_branding
  const socialLinks = useMemo(() => parseSocialLinks(dbConfig?.social_links), [dbConfig?.social_links])
  const initialLogos = useMemo(() => {
    const raw = dbConfig?.logo_urls
    const list = Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : []
    if (list.length > 0) return list.slice(0, 3)
    if (dbConfig?.logo_url && dbConfig.logo_url.trim().length > 0) return [dbConfig.logo_url]
    return ['/uploads/logo/logo1.png']
  }, [dbConfig?.logo_urls, dbConfig?.logo_url])

  const [logoUrls, setLogoUrls] = useState<string[]>(initialLogos)
  const [logoUploading, setLogoUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = (type: 'success' | 'error', message: string) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, type, message }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000)
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return
    if (logoUrls.length >= 3) {
      showToast('error', s?.max_logos || 'Maximum 3 logos')
      return
    }

    const file = e.target.files[0]
    if (!file.type.startsWith('image/')) {
      showToast('error', s?.invalid_image || 'Please select an image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', s?.file_too_large || 'File is too large (max 5MB)')
      return
    }

    setLogoUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await uploadSiteLogo(formData)
      if (res) {
        setLogoUrls(prev => [...prev, res].slice(0, 3))
        showToast('success', s?.upload_success || 'Logo uploaded')
      } else {
        showToast('error', s?.upload_error || 'Logo upload failed')
      }
    } catch (error) {
      console.error('Logo upload error:', error)
      showToast('error', s?.upload_error || 'Logo upload failed')
    }
    setLogoUploading(false)
  }

  const removeLogo = (index: number) => {
    setLogoUrls(prev => prev.filter((_, i) => i !== index))
    showToast('success', s?.remove_success || 'Logo removed')
  }

  const handleSave = async () => {
    setIsSaving(true)
    const formData = new FormData()
    formData.set('logo_urls_json', JSON.stringify(logoUrls))
    formData.set('logo_url', logoUrls[0] || '')
    formData.set('site_name', dbConfig?.site_name || 'StudentBiz')
    formData.set('contact_email', dbConfig?.contact_email || 'info@studentbiz.am')
    formData.set('analytics_id', dbConfig?.analytics_id || '')
    formData.set('is_maintenance', String(!!dbConfig?.is_maintenance))
    formData.set('navbar_config_json', JSON.stringify(dbConfig?.navbar_config || null))
    formData.set('footer_config_json', JSON.stringify(dbConfig?.footer_config || null))
    formData.set('facebook', socialLinks.facebook)
    formData.set('instagram', socialLinks.instagram)
    formData.set('linkedin', socialLinks.linkedin)

    const result = await updateSiteConfig(formData)
    if (result?.success) {
      showToast('success', s?.saved || 'Branding saved')
      router.refresh()
    } else {
      showToast('error', result?.error || s?.save_error || 'Save failed')
    }
    setIsSaving(false)
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{s?.logos_title || 'Logos'}</h3>
          <p className="text-sm text-slate-500">{s?.logos_help || 'Upload up to 3 logos.'}</p>
        </div>
        <span className="text-xs text-slate-500">{logoUrls.length}/3</span>
      </div>

      <div className="flex flex-wrap gap-4">
        {logoUrls.map((src, idx) => (
          <div key={`${src}-${idx}`} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm group">
            {src && (src.startsWith('http') || src.startsWith('/')) ? (
              <Image src={src} alt={`Logo ${idx + 1}`} fill className="object-contain p-2" sizes="96px" />
            ) : (
              <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">{s?.broken || 'Broken'}</div>
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
              <button type="button" onClick={() => removeLogo(idx)} className="bg-red-500 text-white rounded-full p-2 hover:scale-110 transition shadow-lg">
                <X size={16} />
              </button>
            </div>
          </div>
        ))}
        {logoUrls.length < 3 && (
          <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 hover:border-[#253894] transition text-gray-400 hover:text-[#253894] shadow-sm">
            {logoUploading ? (
              <>
                <Loader2 className="animate-spin" size={22} />
                <span className="text-[10px] mt-1 font-bold">{s?.uploading || 'Uploading...'}</span>
              </>
            ) : (
              <>
                <Upload size={22} />
                <span className="text-[10px] mt-1 font-bold">{s?.add || 'Add'}</span>
              </>
            )}
            <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} disabled={logoUploading} />
          </label>
        )}
      </div>

      <p className="text-xs text-gray-500 flex items-center gap-2">
        <ImageIcon size={14} />
        {s?.size_hint || 'Recommended size: 512?512px. Formats: PNG, JPG, SVG.'}
      </p>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="px-8 py-3 rounded-xl bg-[#253894] text-white font-bold hover:shadow-xl transition disabled:opacity-70"
        >
          {isSaving ? (s?.saving || 'Saving...') : (s?.save || 'Save branding')}
        </button>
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