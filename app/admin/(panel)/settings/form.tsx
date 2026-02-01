'use client'
import { useState } from 'react'
import { updateHomeSettings, uploadSliderImage, uploadSiteLogo, updateSiteConfig, uploadHeroCardLogo } from '@/app/admin/actions'
import { X, Upload, Save, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import Image from 'next/image'
import type { Dictionary } from '@/lib/types'
import type { HomeSettings } from '@/components/home/types'
import type { SiteConfig } from '@prisma/client'
import { useRouter } from 'next/navigation'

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

type LogoToast = {
  id: string
  type: 'success' | 'error'
  message: string
}

export default function SettingsForm({
  initialData,
  dict,
  siteConfig
}: {
  initialData: HomeSettings,
  dict: Dictionary,
  siteConfig: SiteConfig | null
}) {
  const t = dict.admin.settings
  const branding = dict.admin?.settings_branding
  const router = useRouter()
  const config = siteConfig || {
    site_name: 'StudentBiz',
    logo_url: '',
    logo_urls: null,
    navbar_config: null,
    footer_config: null,
    contact_email: 'info@studentbiz.am',
    analytics_id: '',
    is_maintenance: false,
    social_links: { facebook: '', instagram: '', linkedin: '' }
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
  const socialLinks = parseSocialLinks(config.social_links)

  const getInitialImages = () => {
    if (Array.isArray(initialData.slider_images)) return initialData.slider_images
    try { return typeof initialData.slider_images === 'string' ? JSON.parse(initialData.slider_images) : [] } catch { return [] }
  }

  const getInitialLogos = () => {
    const raw = config.logo_urls
    const list = Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : []
    if (list.length > 0) return list.slice(0, 3)
    if (config.logo_url && config.logo_url.trim().length > 0) return [config.logo_url]
    return ['/uploads/logo/logo1.png']
  }

  const [images, setImages] = useState<string[]>(getInitialImages())
  const [logoUrls, setLogoUrls] = useState<string[]>(getInitialLogos())
  const [logoUploading, setLogoUploading] = useState(false)
  const [heroCardLogo, setHeroCardLogo] = useState<string>(initialData.hero_card_logo_url || '')
  const [heroCardUploading, setHeroCardUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [logoToasts, setLogoToasts] = useState<LogoToast[]>([])

  const showToast = (type: 'success' | 'error', message: string) => {
    const id = Math.random().toString(36).substr(2, 9)
    const toast: Toast = { id, type, message }
    setToasts(prev => [...prev, toast])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }

  const showLogoToast = (type: 'success' | 'error', message: string) => {
    const id = Math.random().toString(36).substr(2, 9)
    const toast: LogoToast = { id, type, message }
    setLogoToasts(prev => [...prev, toast])
    setTimeout(() => {
      setLogoToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return
    if (logoUrls.length >= 3) {
      showLogoToast('error', branding?.max_logos || 'Maximum 3 logos')
      return
    }

    const file = e.target.files[0]
    if (!file.type.startsWith('image/')) {
      showLogoToast('error', branding?.invalid_image || 'Please select an image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showLogoToast('error', branding?.file_too_large || 'File is too large (max 5MB)')
      return
    }

    setLogoUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await uploadSiteLogo(formData)
      if (res) {
        setLogoUrls(prev => [...prev, res].slice(0, 3))
        showLogoToast('success', branding?.upload_success || 'Logo uploaded')
      } else {
        showLogoToast('error', branding?.upload_error || 'Logo upload failed')
      }
    } catch (error) {
      console.error('Logo upload error:', error)
      showLogoToast('error', branding?.upload_error || 'Logo upload failed')
    }
    setLogoUploading(false)
  }

  const removeLogo = (index: number) => {
    setLogoUrls(prev => prev.filter((_, i) => i !== index))
    showLogoToast('success', branding?.remove_success || 'Logo removed')
  }

  const handleHeroCardLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return

    const file = e.target.files[0]
    if (!file.type.startsWith('image/')) {
      showToast('error', t.hero_card_logo_invalid || 'Please select an image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', t.hero_card_logo_too_large || 'File is too large (max 5MB)')
      return
    }

    setHeroCardUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await uploadHeroCardLogo(formData)
      if (res) {
        setHeroCardLogo(res)
        showToast('success', t.hero_card_logo_uploaded || 'Logo uploaded')
      } else {
        showToast('error', t.hero_card_logo_error || 'Logo upload failed')
      }
    } catch (error) {
      console.error('Hero card logo upload error:', error)
      showToast('error', t.hero_card_logo_error || 'Logo upload failed')
    }
    setHeroCardUploading(false)
  }

  const removeHeroCardLogo = () => {
    setHeroCardLogo('')
    showToast('success', t.hero_card_logo_removed || 'Logo removed')
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return
    
    const file = e.target.files[0]
    
    // File validation
    if (!file.type.startsWith('image/')) {
      showToast('error', t.slider_invalid || 'Please select an image')
      return
    }
    
    if (file.size > 10 * 1024 * 1024) { // 10MB
      showToast('error', t.slider_too_large || 'File is too large (max 10MB)')
      return
    }

    setLoading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
        const res = await uploadSliderImage(formData)
        if (res) {
          setImages([...images, res])
          showToast('success', t.slider_uploaded || 'Image uploaded successfully!')
        } else {
          showToast('error', t.slider_upload_error || 'Upload failed')
        }
    } catch (error) { 
        console.error('Upload error:', error)
        showToast('error', t.slider_upload_error || 'Upload failed')
    }
    setLoading(false)
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
    showToast('success', t.slider_removed || 'Image removed')
  }

  const handleSave = async (formData: FormData) => {
    // Required fields check
    const heroTitleEn = formData.get('hero_title_en')
    const heroTitleHy = formData.get('hero_title_hy')

    if (!heroTitleEn || !heroTitleHy) {
      showToast('error', t.validation_required || 'Please fill out all required fields')
      return
    }

    setIsSaving(true)
    try {
      formData.set('logo_urls_json', JSON.stringify(logoUrls))
      formData.set('logo_url', logoUrls[0] || '')

      // Pass image list as JSON
      formData.set('slider_images_json', JSON.stringify(images))
      formData.set('hero_card_logo_url', heroCardLogo)
      const result = await updateHomeSettings(formData)
      const configResult = await updateSiteConfig(formData)

      if (result?.success) {
        showToast('success', t.save_success || 'Settings saved successfully!')
      } else {
        showToast('error', result?.error || t.save_error || 'Save failed')
      }

      if (configResult?.success) {
        router.refresh()
      } else if (configResult?.error) {
        showLogoToast('error', configResult.error)
      }
    } catch (error) {
      console.error('Save error:', error)
      showToast('error', t.save_critical || 'Critical save error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <form action={handleSave} className="space-y-8">
        <input type="hidden" name="site_name" value={config.site_name || 'StudentBiz'} />
        <input type="hidden" name="contact_email" value={config.contact_email || 'info@studentbiz.am'} />
        <input type="hidden" name="analytics_id" value={config.analytics_id || ''} />
        <input type="hidden" name="is_maintenance" value={String(!!config.is_maintenance)} />
        <input type="hidden" name="facebook" value={socialLinks.facebook} />
        <input type="hidden" name="instagram" value={socialLinks.instagram} />
        <input type="hidden" name="linkedin" value={socialLinks.linkedin} />
        <input type="hidden" name="navbar_config_json" value={JSON.stringify(config.navbar_config || null)} />
        <input type="hidden" name="footer_config_json" value={JSON.stringify(config.footer_config || null)} />
        <input type="hidden" name="hero_card_logo_url" value={heroCardLogo} />
        <div className="border-b pb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800">{branding?.logos_title || 'Logos'}</h3>
            <span className="text-xs text-gray-500">{logoUrls.length}/3</span>
          </div>
          <div className="flex flex-wrap gap-4">
            {logoUrls.map((src, idx) => (
              <div key={`${src}-${idx}`} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm group">
                {src && (src.startsWith('http') || src.startsWith('/')) ? (
                  <Image src={src} alt={`Logo ${idx + 1}`} fill className="object-contain p-2" sizes="112px" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
                    {branding?.broken || 'Broken'}
                  </div>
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
                    <span className="text-[10px] mt-1 font-bold">{branding?.uploading || 'Uploading...'}</span>
                  </>
                ) : (
                  <>
                    <Upload size={22} />
                    <span className="text-[10px] mt-1 font-bold">{branding?.add || 'Add'}</span>
                  </>
                )}
                <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} disabled={logoUploading} />
              </label>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            {branding?.logos_help || 'Upload up to 3 logos.'} {branding?.size_hint || 'Recommended size: 512×512px. Formats: PNG, JPG, SVG.'}
          </p>
        </div>
      
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b pb-8">
          <div className="space-y-4">
              <h3 className="font-bold text-[#253894] flex items-center gap-2"><span className="bg-blue-100 px-2 rounded">EN</span> {t.hero_en}</h3>
              <input name="hero_title_en" defaultValue={initialData.hero_title_en} placeholder={t.title_label} className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20" required />
              <input name="hero_subtitle_en" defaultValue={initialData.hero_subtitle_en} placeholder={t.subtitle_label} className="w-full p-3 border rounded-lg font-bold text-[#63A900] outline-none focus:ring-2 focus:ring-[#253894]/20" />
              <textarea name="hero_desc_en" defaultValue={initialData.hero_desc_en} placeholder={t.desc_label} rows={3} className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20" />
              <input
                name="hero_badge_en"
                defaultValue={initialData.hero_badge_en}
                placeholder={t.hero_badge_label || 'Badge text (EN)'}
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
              />
          </div>
          <div className="space-y-4">
              <h3 className="font-bold text-[#63A900] flex items-center gap-2"><span className="bg-green-100 px-2 rounded">HY</span> {t.hero_hy}</h3>
              <input name="hero_title_hy" defaultValue={initialData.hero_title_hy} placeholder={t.title_label} className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20" required />
              <input name="hero_subtitle_hy" defaultValue={initialData.hero_subtitle_hy} placeholder={t.subtitle_label} className="w-full p-3 border rounded-lg font-bold text-[#63A900] outline-none focus:ring-2 focus:ring-[#253894]/20" />
              <textarea name="hero_desc_hy" defaultValue={initialData.hero_desc_hy} placeholder={t.desc_label} rows={3} className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20" />
              <input
                name="hero_badge_hy"
                defaultValue={initialData.hero_badge_hy}
                placeholder={t.hero_badge_label || 'Badge text (HY)'}
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
              />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-b pb-8">
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800">{t.cta_title || 'CTA Buttons'}</h3>
            <input
              name="hero_cta_primary_label_en"
              defaultValue={initialData.hero_cta_primary_label_en}
              placeholder={t.cta_primary_label_en || 'Primary CTA label (EN)'}
              className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
            />
            <input
              name="hero_cta_primary_label_hy"
              defaultValue={initialData.hero_cta_primary_label_hy}
              placeholder={t.cta_primary_label_hy || 'Primary CTA label (HY)'}
              className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
            />
            <input
              name="hero_cta_primary_href"
              defaultValue={initialData.hero_cta_primary_href}
              placeholder={t.cta_primary_href_label || '/{lang}/apply'}
              className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
            />
          </div>
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800">{t.cta_secondary_title || 'Secondary CTA'}</h3>
            <input
              name="hero_cta_secondary_label_en"
              defaultValue={initialData.hero_cta_secondary_label_en}
              placeholder={t.cta_secondary_label_en || 'Secondary CTA label (EN)'}
              className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
            />
            <input
              name="hero_cta_secondary_label_hy"
              defaultValue={initialData.hero_cta_secondary_label_hy}
              placeholder={t.cta_secondary_label_hy || 'Secondary CTA label (HY)'}
              className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
            />
            <input
              name="hero_cta_secondary_href"
              defaultValue={initialData.hero_cta_secondary_href}
              placeholder={t.cta_secondary_href_label || '/{lang}#calendar'}
              className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
            />
          </div>
        </div>

        <div className="border-b pb-8">
          <h3 className="font-bold text-gray-800 mb-4">{t.stats_title}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                  <div key={i} className="p-4 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
                      <input
                        name={`stat_${i}_value`}
                        defaultValue={initialData[`stat_${i}_value` as keyof HomeSettings] as string}
                        className="w-full p-2 border rounded font-bold text-center text-xl text-[#253894]"
                        placeholder={t.stats_value_ph || 'Value'}
                      />
                      <div className="grid grid-cols-2 gap-2">
                         <input
                           name={`stat_${i}_label_hy`}
                           defaultValue={initialData[`stat_${i}_label_hy` as keyof HomeSettings] as string}
                           className="w-full p-2 border rounded text-xs text-center"
                           placeholder={t.stats_label_hy_ph || 'HY Label'}
                         />
                         <input
                           name={`stat_${i}_label_en`}
                           defaultValue={initialData[`stat_${i}_label_en` as keyof HomeSettings] as string}
                           className="w-full p-2 border rounded text-xs text-center"
                           placeholder={t.stats_label_en_ph || 'EN Label'}
                         />
                      </div>
                  </div>
              ))}
          </div>
        </div>

        <div>
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            {t.slider_title}{' '}
            <span className="text-xs text-gray-500 font-normal">({images.length} {t.slider_count || 'images'})</span>
          </h3>
          <div className="flex flex-wrap gap-4 mb-4">
              {images.map((src, idx) => (
                  <div key={idx} className="relative w-40 h-24 rounded-xl overflow-hidden group border-2 border-gray-200 shadow-sm hover:shadow-md transition">
                      {src && (src.startsWith('http') || src.startsWith('/')) ? (
                        <Image src={src} alt={`Slide ${idx + 1}`} fill className="object-cover" sizes="160px" />
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
                          {t.broken || 'Broken'}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <button type="button" onClick={() => removeImage(idx)} className="bg-red-500 text-white rounded-full p-2 hover:scale-110 transition shadow-lg"><X size={16} /></button>
                      </div>
                  </div>
              ))}
              <label className="w-40 h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 hover:border-[#253894] transition text-gray-400 hover:text-[#253894] shadow-sm hover:shadow-md">
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={24} />
                      <span className="text-[10px] mt-1 font-bold">{t.slider_uploading || 'Uploading...'}</span>
                    </>
                  ) : (
                    <>
                      <Upload size={24} />
                      <span className="text-[10px] mt-1 font-bold">{t.add_photo}</span>
                    </>
                  )}
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={loading} />
              </label>
          </div>
          <p className="text-xs text-gray-500">{t.slider_hint || 'Max 10MB per file. Recommended size: 1920x600px'}</p>
          <input type="hidden" name="slider_images_json" value={JSON.stringify(images)} />
        </div>

        <div className="border-b pb-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="font-bold text-gray-800">{t.hero_card_title || 'Hero card (below slider)'}</h3>
              <p className="text-xs text-gray-500 mt-1">{t.hero_card_desc || 'Small card that appears on the slider image.'}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h4 className="font-semibold text-[#253894] flex items-center gap-2">
                <span className="bg-blue-100 px-2 rounded text-xs">EN</span>
                {t.hero_card_title_label || 'Card title'}
              </h4>
              <input
                name="hero_card_title_en"
                defaultValue={initialData.hero_card_title_en}
                placeholder={t.hero_card_title_label || 'Card title'}
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
                required
              />
              <input
                name="hero_card_subtitle_en"
                defaultValue={initialData.hero_card_subtitle_en}
                placeholder={t.hero_card_subtitle_label || 'Card subtitle'}
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
              />
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-[#63A900] flex items-center gap-2">
                <span className="bg-green-100 px-2 rounded text-xs">HY</span>
                {t.hero_card_title_label || 'Card title'}
              </h4>
              <input
                name="hero_card_title_hy"
                defaultValue={initialData.hero_card_title_hy}
                placeholder={t.hero_card_title_label || 'Card title'}
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
                required
              />
              <input
                name="hero_card_subtitle_hy"
                defaultValue={initialData.hero_card_subtitle_hy}
                placeholder={t.hero_card_subtitle_label || 'Card subtitle'}
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#253894]/20"
              />
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <label className="text-sm font-semibold text-gray-700">{t.hero_card_logo_label || 'Card logo'}</label>
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm flex items-center justify-center">
                {heroCardLogo ? (
                  <Image src={heroCardLogo} alt="Hero card logo" fill className="object-contain p-2" sizes="64px" />
                ) : (
                  <span className="text-[11px] font-bold text-gray-400">SB</span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="px-4 py-2 rounded-lg border-2 border-dashed border-gray-300 text-sm font-semibold text-gray-600 hover:border-[#253894] hover:text-[#253894] transition cursor-pointer">
                  {heroCardUploading ? (t.hero_card_logo_uploading || 'Uploading...') : (t.hero_card_logo_upload || 'Upload logo')}
                  <input type="file" className="hidden" accept="image/*" onChange={handleHeroCardLogoUpload} disabled={heroCardUploading} />
                </label>
                {heroCardLogo && (
                  <button type="button" onClick={removeHeroCardLogo} className="px-4 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition">
                    {t.hero_card_logo_remove || 'Remove'}
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs text-gray-500">{t.hero_card_logo_hint || 'Recommended size: 256x256. Formats: PNG, JPG, SVG.'}</p>
          </div>
        </div>

        <button type="submit" disabled={isSaving} className="w-full bg-[#253894] disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl shadow-lg hover:bg-blue-900 transition flex items-center justify-center gap-2">
          {isSaving ? <Loader2 className="animate-spin"/> : <Save size={20}/>}
          {isSaving ? (t.saving || 'Saving...') : t.save_btn}
        </button>
      </form>

      {/* Toast Notifications */}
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

      <div className="fixed bottom-6 left-6 z-50 space-y-3 max-w-md">
        {logoToasts.map(toast => (
            <div
                key={toast.id}
                className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-lg backdrop-blur-md border animate-in slide-in-from-left ${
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
    </>
  )
}
