"use client"

import { useState, type ChangeEvent } from 'react'
import { Globe, Mail, Share2, BarChart, ShieldAlert, Image as ImageIcon, UploadCloud } from 'lucide-react'
import type { SiteConfig } from '@prisma/client'
import { updateSiteConfig, uploadSiteLogo } from '@/app/admin/actions'
import Image from 'next/image'
import type { Dictionary } from '@/lib/types'

type SocialLinks = {
    facebook: string
    instagram: string
    linkedin: string
}

type SiteConfigForm = {
    site_name: string
    logo_url: string
    contact_email: string
    analytics_id: string
    is_maintenance: boolean
    social_links: SocialLinks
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

export function AdvancedSettingsForm({ dbConfig, dict }: { dbConfig: SiteConfig | null; dict: Dictionary }) {
    const s = dict.admin?.settings_advanced
    const socialLinks = parseSocialLinks(dbConfig?.social_links)

    const config: SiteConfigForm = {
        site_name: dbConfig?.site_name ?? 'StudentBiz',
        logo_url: dbConfig?.logo_url ?? '',
        contact_email: dbConfig?.contact_email ?? 'info@studentbiz.am',
        analytics_id: dbConfig?.analytics_id ?? '',
        is_maintenance: dbConfig?.is_maintenance ?? false,
        social_links: socialLinks
    }

    const [logoUrl, setLogoUrl] = useState(config.logo_url || '/uploads/logo/logo1.png')
    const [logoUploading, setLogoUploading] = useState(false)

    const handleSubmit = async (formData: FormData) => {
        await updateSiteConfig(formData)
    }

    const handleLogoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return
        if (!file.type.startsWith('image/')) {
            alert(s?.logo_invalid || 'Please choose a valid image file')
            return
        }
        setLogoUploading(true)
        const formData = new FormData()
        formData.set('file', file)
        const uploaded = await uploadSiteLogo(formData)
        if (uploaded) {
            setLogoUrl(uploaded)
        } else {
            alert(s?.logo_upload_error || 'Logo upload failed')
        }
        setLogoUploading(false)
    }

    return (
        <form action={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Basic Info */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
                <h3 className="font-bold text-lg flex items-center gap-2 border-b pb-4">
                    <Globe className="text-blue-500" /> {s?.basic_title || 'Basic information'}
                </h3>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">{s?.logo_label || 'Logo'}</label>
                        <div className="flex items-center gap-4">
                            <div className="w-20 h-20 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center overflow-hidden">
                                <Image
                                    src={logoUrl || '/uploads/logo/logo1.png'}
                                    alt="Logo preview"
                                    width={80}
                                    height={80}
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-gray-800 transition">
                                    <UploadCloud size={14} />
                                    {logoUploading ? (s?.uploading || 'Uploading...') : (s?.upload_logo || 'Upload logo')}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleLogoUpload}
                                        disabled={logoUploading}
                                    />
                                </label>
                                <p className="text-xs text-gray-500 flex items-center gap-2">
                                    <ImageIcon size={14} />
                                    {s?.logo_formats || 'PNG, JPG, SVG'}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">{s?.site_name_label || 'Site name'}</label>
                        <input
                            name="site_name"
                            defaultValue={config.site_name}
                            className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">{s?.contact_email_label || 'Contact email'}</label>
                        <div className="relative">
                            <input
                                name="contact_email"
                                defaultValue={config.contact_email}
                                className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition"
                            />
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Analytics & Security */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
                <h3 className="font-bold text-lg flex items-center gap-2 border-b pb-4">
                    <ShieldAlert className="text-orange-500" /> {s?.analytics_title || 'Analytics & Status'}
                </h3>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">{s?.analytics_id_label || 'Google Analytics ID'}</label>
                        <div className="relative">
                            <input
                                name="analytics_id"
                                defaultValue={config.analytics_id || ''}
                                className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition"
                                placeholder="G-XXXXXXXXXX"
                            />
                            <BarChart className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-orange-50 rounded-2xl border border-orange-100">
                        <div>
                            <p className="font-bold text-orange-900 text-sm">{s?.maintenance_title || 'Maintenance mode'}</p>
                            <p className="text-xs text-orange-700/70">{s?.maintenance_desc || 'Hide the site from visitors'}</p>
                        </div>
                        <input
                            type="checkbox"
                            name="is_maintenance"
                            value="true"
                            defaultChecked={config.is_maintenance}
                            className="w-6 h-6 rounded border-orange-300 text-orange-600 focus:ring-orange-500"
                        />
                    </div>
                </div>
            </div>

            {/* Social Links */}
            <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
                <h3 className="font-bold text-lg flex items-center gap-2 border-b pb-4">
                    <Share2 className="text-purple-500" /> {s?.socials_title || 'Social networks'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">{s?.facebook_label || 'Facebook'}</label>
                        <input
                            name="facebook"
                            defaultValue={socialLinks.facebook || ''}
                            className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-purple-500 outline-none transition"
                            placeholder={s?.facebook_placeholder || 'https://facebook.com/...'}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">{s?.instagram_label || 'Instagram'}</label>
                        <input
                            name="instagram"
                            defaultValue={socialLinks.instagram || ''}
                            className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-purple-500 outline-none transition"
                            placeholder={s?.instagram_placeholder || 'https://instagram.com/...'}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">{s?.linkedin_label || 'LinkedIn'}</label>
                        <input
                            name="linkedin"
                            defaultValue={socialLinks.linkedin || ''}
                            className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-purple-500 outline-none transition"
                            placeholder={s?.linkedin_placeholder || 'https://linkedin.com/...'}
                        />
                    </div>
                </div>
            </div>

            <div className="lg:col-span-2 flex justify-end">
                <input type="hidden" name="logo_url" value={logoUrl} />
                <button className="px-10 py-4 bg-[#253894] text-white rounded-2xl font-bold hover:shadow-2xl hover:shadow-blue-500/30 transition-all active:scale-[0.98]">
                    {s?.save_btn || 'Save global settings'}
                </button>
            </div>
        </form>
    )
}
