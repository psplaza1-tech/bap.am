"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import { createGallery, deleteGallery } from '@/app/admin/actions'
import {
  Trash2,
  Upload,
  Film,
  Image as ImageIcon,
  Plus,
  Loader2,
  AlertCircle,
  CheckCircle,
  Search,
  X
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import type { Dictionary } from '@/lib/types'

type GalleryMedia = {
  url?: string
  type?: string
}

type GalleryItem = {
  id: number
  type: string
  media_url: unknown
  caption: string
  created_at: string
}

type Toast = {
  id: string
  type: 'success' | 'error'
  message: string
}

type GalleryPreview = {
  url: string
  type: 'image' | 'video'
  count: number
}

export default function GalleryAdminClient({
  gallery,
  dict
}: {
  gallery: GalleryItem[]
  dict: Dictionary
}) {
  const [isUploading, setIsUploading] = useState(false)
  const [previews, setPreviews] = useState<string[]>([])
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'photo' | 'video'>('all')
  const [isDragActive, setIsDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const t = dict?.admin?.gallery

  const labels = {
    title: t?.page_title || t?.library_title || 'Gallery',
    subtitle: t?.page_subtitle || 'Manage albums, photos, and videos in one place.',
    kicker: t?.page_kicker || 'Media Control',
    search: t?.search_placeholder || 'Search albums...',
    filterAll: t?.filter_all || 'All',
    filterPhotos: t?.filter_photos || 'Photos',
    filterVideos: t?.filter_videos || 'Videos',
    statAlbums: t?.stat_albums || 'Albums',
    statItems: t?.stat_items || 'Items',
    clear: t?.clear_btn || 'Clear selection',
    emptyFiltered: t?.empty_filtered || 'No albums match your search.'
  }
  const messages = {
    nameRequired: t?.name_required || 'Please enter album name',
    filesRequired: t?.files_required || 'Please select files',
    uploadSuccess: t?.upload_success || 'Album created successfully',
    uploadError: t?.upload_error || 'Failed to create album',
    uploadFailed: t?.upload_failed || 'Upload failed'
  }
  const fileCountLabel = t?.selected_label || 'Selected'
  const formatsLabel = t?.formats_label || 'Images & video (JPG, PNG, MP4)'
  const dropHereLabel = t?.drop_here || 'Drop files here'
  const addMoreLabel = t?.add_more || 'Add more'
  const fileCount = previews.length

  const syncFileInput = (files: File[]) => {
    if (!fileInputRef.current) return
    const dataTransfer = new DataTransfer()
    files.forEach((file) => dataTransfer.items.add(file))
    fileInputRef.current.files = dataTransfer.files
  }

  const updateSelectedFiles = (files: File[]) => {
    setSelectedFiles(files)
    setPreviews((prev) => {
      prev.forEach((src) => {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src)
      })
      return files.map((file) => URL.createObjectURL(file))
    })
    syncFileInput(files)
  }

  const showToast = (type: 'success' | 'error', message: string) => {
    const id = Math.random().toString(36).substr(2, 9)
    const toast: Toast = { id, type, message }
    setToasts((prev) => [...prev, toast])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }

  const parseMedia = (item: GalleryItem): GalleryPreview => {
    let media: GalleryMedia[] = []

    if (typeof item.media_url === 'object' && item.media_url !== null) {
      if (Array.isArray(item.media_url)) {
        media = item.media_url as GalleryMedia[]
      } else {
        media = [item.media_url as GalleryMedia]
      }
    } else if (typeof item.media_url === 'string') {
      try {
        const parsed = JSON.parse(item.media_url)
        media = Array.isArray(parsed) ? parsed : [parsed]
      } catch {
        media = []
      }
    }

    const first = media[0] || { url: '/placeholder.jpg', type: 'image' }
    let url = first.url || '/placeholder.jpg'
    if (url.startsWith('uploads')) url = '/' + url

    return {
      url,
      type: (first.type || (item.type === 'video' ? 'video' : 'image')) as 'image' | 'video',
      count: media.length || 1
    }
  }

  const galleryWithPreview = useMemo(
    () => gallery.map((item) => ({ ...item, preview: parseMedia(item) })),
    [gallery]
  )

  const stats = useMemo(() => {
    const totalAlbums = galleryWithPreview.length
    const totalItems = galleryWithPreview.reduce((sum, item) => sum + item.preview.count, 0)
    const photoAlbums = galleryWithPreview.filter((item) => item.preview.type !== 'video').length
    const videoAlbums = galleryWithPreview.filter((item) => item.preview.type === 'video').length
    return { totalAlbums, totalItems, photoAlbums, videoAlbums }
  }, [galleryWithPreview])

  const filteredGallery = useMemo(() => {
    const search = query.trim().toLowerCase()
    return galleryWithPreview.filter((item) => {
      if (filter === 'photo' && item.preview.type === 'video') return false
      if (filter === 'video' && item.preview.type !== 'video') return false
      if (!search) return true
      return (item.caption || '').toLowerCase().includes(search)
    })
  }, [galleryWithPreview, filter, query])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return
    const files = Array.from(e.target.files)
    updateSelectedFiles(files)
  }

  const clearPreviews = () => {
    setPreviews((prev) => {
      prev.forEach((src) => {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src)
      })
      return []
    })
    setSelectedFiles([])
    if (fileInputRef.current) fileInputRef.current.value = ''
    syncFileInput([])
  }

  const removePreview = (index: number) => {
    setPreviews((prev) => {
      const next = prev.filter((_, i) => i !== index)
      const removed = prev[index]
      if (removed?.startsWith('blob:')) URL.revokeObjectURL(removed)
      return next
    })
    setSelectedFiles((prev) => {
      const next = prev.filter((_, i) => i !== index)
      syncFileInput(next)
      return next
    })
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragActive(true)
  }

  const handleDragLeave = () => {
    setIsDragActive(false)
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragActive(false)
    const files = Array.from(event.dataTransfer.files).filter((file) => {
      return file.type.startsWith('image/') || file.type.startsWith('video/')
    })
    if (files.length > 0) updateSelectedFiles([...selectedFiles, ...files])
  }

  useEffect(() => {
    return () => {
      previews.forEach((src) => {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src)
      })
    }
  }, [previews])

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.35em] text-[#63A900]">{labels.kicker}</p>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">{labels.title}</h1>
          <p className="text-slate-500 mt-2 max-w-2xl">{labels.subtitle}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white border border-slate-100 rounded-2xl px-4 py-3 shadow-sm">
            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-black">{labels.statAlbums}</p>
            <p className="text-xl font-black text-slate-900 mt-1">{stats.totalAlbums}</p>
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl px-4 py-3 shadow-sm">
            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-black">{labels.statItems}</p>
            <p className="text-xl font-black text-slate-900 mt-1">{stats.totalItems}</p>
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl px-4 py-3 shadow-sm">
            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-black">{labels.filterPhotos}</p>
            <p className="text-xl font-black text-slate-900 mt-1">{stats.photoAlbums}</p>
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl px-4 py-3 shadow-sm">
            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-black">{labels.filterVideos}</p>
            <p className="text-xl font-black text-slate-900 mt-1">{stats.videoAlbums}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-1">
          <div className="bg-white rounded-3xl shadow-lg shadow-blue-900/5 border border-gray-100 sticky top-8 overflow-hidden">
            <div className="bg-gradient-to-r from-[#253894] via-[#3a4ba8] to-[#63A900] px-6 sm:px-8 py-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-white/70 font-black">{labels.kicker}</p>
              <h3 className="font-extrabold text-2xl text-white mt-2 flex items-center gap-2">
                <Upload className="text-white/80" /> {t?.upload_title || 'Upload'}
              </h3>
              <p className="text-sm text-white/80 mt-2">{t?.upload_desc || 'Create a new album or add media.'}</p>
            </div>

            <form
              action={async (formData) => {
                if (!formData.get('caption')) {
                  showToast('error', messages.nameRequired)
                  return
                }
                if (selectedFiles.length === 0) {
                  showToast('error', messages.filesRequired)
                  return
                }
                setIsUploading(true)
                try {
                  const result = await createGallery(formData)
                  if (result?.success) {
                    showToast('success', messages.uploadSuccess)
                    clearPreviews()
                    const form = document.getElementById('gallery-form') as HTMLFormElement
                    form?.reset()
                  } else {
                    const errorMsg = result?.error || messages.uploadError
                    showToast('error', errorMsg)
                    console.error('Gallery upload error:', result?.error)
                  }
                } catch (error) {
                  const errorMsg = error instanceof Error ? error.message : messages.uploadFailed
                  showToast('error', errorMsg)
                  console.error('Gallery form action error:', error)
                } finally {
                  setIsUploading(false)
                }
              }}
              id="gallery-form"
              className="space-y-6 p-6 sm:p-8"
            >
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                  {t?.album_name_label || 'Album name'}
                </label>
                <input
                  name="caption"
                  placeholder={t?.album_name_ph || 'Album title'}
                  className="w-full p-4 bg-gray-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-[#253894]/20 focus:bg-white transition font-medium text-gray-800 placeholder:text-gray-400"
                  required
                />
              </div>

              <div className="relative group">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                    {t?.files_label || 'Files'}
                  </label>
                  <div className="flex items-center gap-3">
                    {fileCount > 0 && (
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#253894] bg-[#253894]/10 px-2 py-1 rounded-full">
                        {fileCountLabel} {fileCount}
                      </span>
                    )}
                    {previews.length > 0 && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#253894] hover:text-[#1a2b7a] transition"
                        >
                          {addMoreLabel}
                        </button>
                        <button
                          type="button"
                          onClick={clearPreviews}
                          className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 hover:text-[#253894] transition"
                        >
                          {labels.clear}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  name="media"
                  multiple
                  accept="image/*,video/*"
                  className={`absolute inset-0 w-full h-48 opacity-0 z-20 mt-6 ${
                    previews.length > 0 ? 'pointer-events-none' : 'cursor-pointer'
                  }`}
                  onChange={handleFileSelect}
                  required
                />
                <div
                  className={`w-full h-48 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ${
                    previews.length > 0
                      ? 'border-[#63A900] bg-green-50/30'
                      : isDragActive
                        ? 'border-[#253894] bg-blue-50/40'
                        : 'border-gray-300 group-hover:border-[#253894] group-hover:bg-blue-50/30'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {previews.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2 p-2 w-full h-full overflow-hidden">
                      {previews.slice(0, 6).map((src, i) => (
                        <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-gray-200 group">
                          <Image src={src} alt="" fill className="object-cover" unoptimized />
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              removePreview(i)
                            }}
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                          >
                            <X size={12} />
                          </button>
                          {i === 5 && previews.length > 6 && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-bold text-xs">
                              +{previews.length - 6}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-3 group-hover:bg-white group-hover:text-[#253894] group-hover:shadow-md transition transform group-hover:scale-110">
                        <Plus size={24} />
                      </div>
                      <p className="text-sm font-bold text-gray-600 group-hover:text-[#253894]">
                        {isDragActive ? dropHereLabel : (t?.select_files || 'Select files')}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {t?.drag_drop || 'or drag and drop here'}
                      </p>
                    </>
                  )}
                </div>
                <p className="mt-3 text-xs text-slate-400 font-semibold">{formatsLabel}</p>
              </div>

              <button
                disabled={isUploading}
                className="w-full py-4 bg-[#253894] disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold rounded-xl hover:bg-[#1a2b7a] transition shadow-lg shadow-blue-900/20 flex justify-center items-center gap-2"
              >
                {isUploading ? <Loader2 className="animate-spin" /> : t?.publish_btn || 'Publish Album'}
              </button>
            </form>
          </div>
        </div>

        <div className="xl:col-span-2 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={labels.search}
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm font-semibold focus:border-[#253894] focus:ring-2 focus:ring-[#253894]/20"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {([
                { id: 'all', label: labels.filterAll, count: stats.totalAlbums },
                { id: 'photo', label: labels.filterPhotos, count: stats.photoAlbums },
                { id: 'video', label: labels.filterVideos, count: stats.videoAlbums }
              ] as const).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setFilter(item.id)}
                  className={`px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-[0.2em] transition-all border ${
                    filter === item.id
                      ? 'bg-[#253894] text-white border-[#253894] shadow-lg shadow-blue-900/20'
                      : 'bg-white text-slate-500 border-slate-200 hover:border-[#253894] hover:text-[#253894]'
                  }`}
                >
                  {item.label} <span className="ml-2 text-[10px] font-bold opacity-70">{item.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between px-2">
            <h3 className="font-bold text-gray-800 text-xl">
              {t?.library_title || 'Media Library'}
              <span className="text-gray-400 text-sm ml-2 font-normal">
                {filteredGallery.length} {t?.albums_count || 'albums'}
              </span>
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredGallery.map((item) => {
                const preview = item.preview
                const isVideo = preview.type === 'video'

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={item.id}
                    className="group relative aspect-square bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-gray-100"
                  >
                    {isVideo ? (
                      <video
                        src={preview.url}
                        className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : preview.url && preview.url !== '/placeholder.jpg' ? (
                      <Image
                        src={preview.url}
                        alt={item.caption}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                        <ImageIcon size={48} className="opacity-30" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                      <p className="text-white text-sm font-bold line-clamp-2 mb-3 leading-snug">{item.caption}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-white/80 uppercase font-bold tracking-wider bg-white/20 px-2 py-1 rounded backdrop-blur-sm">
                          {new Date(item.created_at).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })}
                        </span>
                        <form action={async () => { await deleteGallery(item.id) }}>
                          <button className="p-2 bg-white text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition shadow-lg transform hover:scale-105 active:scale-95">
                            <Trash2 size={16} />
                          </button>
                        </form>
                      </div>
                    </div>

                    <div className="absolute top-4 right-4 flex gap-2">
                      {preview.count > 1 && (
                        <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm border border-white/10">
                          {preview.count} {t?.items_count || 'items'}
                        </span>
                      )}
                      <span className="bg-white/90 text-[#253894] p-1.5 rounded-lg shadow-sm">
                        {isVideo ? <Film size={14} /> : <ImageIcon size={14} />}
                      </span>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>

            {filteredGallery.length === 0 && gallery.length > 0 && (
              <div className="col-span-full py-20 text-center text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50/50">
                <div className="bg-white p-4 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <Search size={28} className="opacity-30 text-[#253894]" />
                </div>
                <p className="font-medium text-lg text-gray-600">{labels.emptyFiltered}</p>
                <p className="text-sm">Try another search or clear filters.</p>
              </div>
            )}

            {gallery.length === 0 && (
              <div className="col-span-full py-32 text-center text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50/50">
                <div className="bg-white p-4 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <ImageIcon size={32} className="opacity-20 text-[#253894]" />
                </div>
                <p className="font-medium text-lg text-gray-600">{t?.empty_title || 'Gallery is empty'}</p>
                <p className="text-sm">{t?.empty_desc || 'Upload your first photos or videos'}</p>
              </div>
            )}
          </div>
        </div>

        <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-md">
          <AnimatePresence>
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 20, x: 100 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                exit={{ opacity: 0, y: 20, x: 100 }}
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
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
