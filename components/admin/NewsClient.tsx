"use client"

import { useState, useMemo, useRef } from 'react'
import { createNews, updateNews, deleteNews } from '@/app/admin/actions'
import {
    Plus, Trash2, X, FileText, Search, Calendar,
    Edit, Save, Tag, Loader2, ImageIcon, Filter, AlertCircle, CheckCircle
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import RobustImage from '@/components/RobustImage'
import NewsImageGallery from '@/components/admin/NewsImageGallery'
import { format } from 'date-fns'
import { validateImageUrl } from '@/lib/image-validation'
import type { Dictionary } from '@/lib/types'

// --- ТИПЫ И ХЕЛПЕРЫ ---

// Безопасный парсинг JSON с расширенной валидацией
const parseImages = (raw: unknown): string[] => {
    if (!raw) return []
    try {
        let parsed: unknown
        
        if (typeof raw === 'string') {
            // Попытка парсить как JSON
            try {
                parsed = JSON.parse(raw)
            } catch {
                // Если не JSON, возвращаем как массив с одним элементом
                return raw.trim() ? [raw.trim()] : []
            }
        } else {
            parsed = raw
        }
        
        // Валидация что это массив
        if (!Array.isArray(parsed)) {
            return typeof parsed === 'string' && parsed.trim() ? [parsed.trim()] : []
        }
        
        // Фильтруем и нормализуем URL
        return parsed
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .map(url => url.trim())
            .filter(url => url.length > 0)
    } catch (error) {
        console.warn('Error parsing images:', error)
        return []
    }
}

// Нормализация URL для отображения с валидацией
const normalizeImageUrl = (url: string | null | undefined): string | null => {
    const validation = validateImageUrl(url)
    if (validation.isValid && validation.url) {
        return validation.url
    }
    if (validation.errors.length > 0) {
        console.warn('Image URL validation failed:', validation.errors, 'URL:', url)
    }
    return null
}

const CATEGORIES = ['general', 'tech', 'education', 'business', 'events']

interface NewsItem {
    id: number
    title_hy: string
    title_en: string
    content_hy: string
    content_en: string
    image_url: unknown
    publish_date: string | Date
    category?: string
    created_at?: string | Date
}

interface NewsClientProps {
    news?: NewsItem[]
    dict: Dictionary
}

type Toast = {
    id: string
    type: 'success' | 'error'
    message: string
}

// Цвета категорий
const getCategoryColor = (cat: string) => {
    switch (cat) {
        case 'tech': return 'bg-cyan-50 text-cyan-700 border-cyan-200'
        case 'business': return 'bg-purple-50 text-purple-700 border-purple-200'
        case 'education': return 'bg-emerald-50 text-emerald-700 border-emerald-200'
        case 'events': return 'bg-amber-50 text-amber-700 border-amber-200'
        default: return 'bg-slate-100 text-slate-600 border-slate-200'
    }
}

// --- КОМПОНЕНТ ---

export default function NewsClient({ news = [], dict }: NewsClientProps) {
    const safeNews = useMemo(() => (Array.isArray(news) ? news : []), [news])

    // Состояния
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingItem, setEditingItem] = useState<NewsItem | null>(null)

    // Форма
    const [previews, setPreviews] = useState<string[]>([])
    const [selectedFiles, setSelectedFiles] = useState<File[]>([])
    const [existingImages, setExistingImages] = useState<string[]>([])

    // REFS
    const formRef = useRef<HTMLFormElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Фильтр
    const [search, setSearch] = useState('')
    const [filterCategory, setFilterCategory] = useState('all')

    // UI
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)
    const [toasts, setToasts] = useState<Toast[]>([])

    const showToast = (type: 'success' | 'error', message: string) => {
        const id = Math.random().toString(36).substr(2, 9)
        const toast: Toast = { id, type, message }
        setToasts(prev => [...prev, toast])
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id))
        }, 4000)
    }

    const t = dict?.admin?.news || {
        title: "News",
        search_ph: "Search...",
        create_btn: "Create News",
        modal: { title: "News", date_label: "Date", cover_label: "Images", submit_btn: "Save" }
    }

    // --- ФИЛЬТРАЦИЯ ---
    const filteredNews = useMemo(() => {
        return safeNews.filter(item => {
            const term = search.toLowerCase()
            const matchesSearch = (
                (item.title_en || '').toLowerCase().includes(term) ||
                (item.title_hy || '').toLowerCase().includes(term)
            )
            const matchesCategory = filterCategory === 'all' || item.category === filterCategory
            return matchesSearch && matchesCategory
        })
    }, [safeNews, search, filterCategory])

    // --- HANDLERS ---

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        try {
            if (!e.target.files || e.target.files.length === 0) return
            
            const files = Array.from(e.target.files)
            const maxSize = 5 * 1024 * 1024 // 5MB
            const validImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
            
            let validCount = 0
            const urls: string[] = []
            const validFiles: File[] = []
            
            for (const file of files) {
                // Проверка типа файла
                if (!validImageTypes.includes(file.type)) {
                    console.warn(`Invalid file type: ${file.type}. File: ${file.name}`)
                    showToast('error', `File ${file.name} is not a valid image format`)
                    continue
                }
                
                // Проверка размера файла
                if (file.size > maxSize) {
                    console.warn(`File too large: ${file.size} bytes. Max: ${maxSize} bytes`)
                    showToast('error', `File ${file.name} is too large (max 5MB)`)
                    continue
                }
                
                try {
                    const url = URL.createObjectURL(file)
                    urls.push(url)
                    validFiles.push(file)
                    validCount++
                } catch (error) {
                    console.error('Error creating object URL:', error)
                    showToast('error', `Failed to process ${file.name}`)
                }
            }
            
            if (validCount > 0) {
                setPreviews(prev => [...prev, ...urls])
                setSelectedFiles(prev => [...prev, ...validFiles])
                showToast('success', `Added ${validCount} image(s)`)
            }
            
            // Очищаем input
            e.target.value = ''
        } catch (error) {
            console.error('File change error:', error)
            showToast('error', 'Failed to process files')
        }
    }

    const clearFiles = () => {
        try {
            // Освобождаем blob URLs
            previews.forEach(url => URL.revokeObjectURL(url))
            setPreviews([])
            setSelectedFiles([])
            if (fileInputRef.current) fileInputRef.current.value = ''
            showToast('success', 'New images cleared')
        } catch (error) {
            console.error('Clear files error:', error)
        }
    }

    const removePreviewAt = (index: number) => {
        try {
            setPreviews((prev) => {
                if (index < 0 || index >= prev.length) return prev
                const url = prev[index]
                if (url) URL.revokeObjectURL(url)
                return prev.filter((_, i) => i !== index)
            })
            setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
        } catch (error) {
            console.error('Remove preview error:', error)
        }
    }

    const removeExistingAt = (index: number) => {
        try {
            setExistingImages((prev) => prev.filter((_, i) => i !== index))
        } catch (error) {
            console.error('Remove existing image error:', error)
        }
    }

    const closeModal = () => {
        try {
            previews.forEach(url => URL.revokeObjectURL(url))
        } finally {
            setPreviews([])
            setSelectedFiles([])
            setIsModalOpen(false)
        }
    }

    const openEdit = (item: NewsItem) => {
        try {
            setEditingItem(item)
            setExistingImages(parseImages(item.image_url))
            setPreviews([])
            setSelectedFiles([])
            setErrorMsg(null)
            setIsModalOpen(true)
        } catch (error) {
            console.error('Open edit error:', error)
            showToast('error', 'Failed to open editor')
        }
    }

    const openCreate = () => {
        setEditingItem(null)
        setExistingImages([])
        setPreviews([])
        setSelectedFiles([])
        setErrorMsg(null)
        setIsModalOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this news?')) return
        try {
            const result = await deleteNews(id)
            if (result?.success) {
                showToast('success', 'News deleted successfully!')
            } else {
                showToast('error', result?.error || 'Error deleting news')
            }
        } catch {
            showToast('error', 'Error deleting news')
        }
    }

    const handleSubmitClick = () => {
        if (formRef.current) {
            formRef.current.requestSubmit()
        }
    }

    // 2. Хелпер для форматирования даты (чтобы не было ошибок гидратации)
    const formatDate = (dateString: string | Date) => {
        try {
            return format(new Date(dateString), 'dd.MM.yyyy') // Жесткий формат: 02.12.2025
        } catch {
            return 'Invalid Date'
        }
    }

    return (
        <div className="space-y-8 pb-40 font-sans">

            {/* --- HEADER --- */}
            <div className="flex flex-col xl:flex-row justify-between gap-6 bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] shadow-sm border border-white/50 sticky top-4 z-30 transition-all">
                <h1 className="text-3xl font-extrabold text-slate-800 flex items-center gap-4 w-full xl:w-auto">
                    <div className="bg-gradient-to-br from-[#253894] to-[#63A900] p-3 rounded-2xl text-white shadow-lg shadow-blue-900/20">
                        <FileText size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        {t.title}
                        <span className="block text-xs font-medium text-slate-400 mt-0.5">{filteredNews.length} entries found</span>
                    </div>
                </h1>

                <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
                    {/* Filter */}
                    <div className="relative group w-full sm:w-48">
                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="w-full pl-11 pr-8 py-3.5 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 focus:border-[#253894] outline-none transition-all font-bold text-slate-600 appearance-none cursor-pointer capitalize shadow-sm"
                        >
                            <option value="all">All Categories</option>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    {/* Search */}
                    <div className="relative group w-full sm:w-64">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#253894] transition-colors" size={20} />
                        <input
                            placeholder={t.search_ph}
                            value={search} onChange={e => setSearch(e.target.value)}
                            className="w-full pl-12 pr-4 py-3.5 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 focus:border-[#253894] focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium shadow-sm"
                        />
                    </div>

                    <button
                        onClick={openCreate}
                        className="bg-[#253894] text-white px-6 py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#1a2b7a] active:scale-95 transition-all shadow-lg shadow-blue-900/20 whitespace-nowrap"
                    >
                        <Plus size={20} strokeWidth={3} /> <span className="hidden sm:inline">{t.create_btn}</span>
                    </button>
                </div>
            </div>

            {/* --- GRID LIST --- */}
            <div className="grid grid-cols-1 gap-5">
                <AnimatePresence mode='popLayout'>
                    {filteredNews.map((item: NewsItem) => {
                        const imgs = parseImages(item.image_url)
                        const thumb = normalizeImageUrl(imgs[0] || null)

                        return (
                            <motion.div
                                layout
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                key={item.id}
                                className="group flex flex-col md:flex-row gap-6 bg-white p-5 rounded-[2rem] border border-slate-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 relative overflow-hidden"
                            >
                                {/* Image Container */}
                                <div className="w-full md:w-64 h-52 md:h-auto min-h-[200px] relative rounded-2xl overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100 shadow-inner flex items-center justify-center">
                                    {thumb ? (
                                        <div className="relative w-full h-full">
                                            <RobustImage
                                                src={thumb}
                                                alt={item.title_en || item.title_hy || 'News thumbnail'}
                                                fill
                                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                                                sizes="(max-width: 768px) 100vw, 300px"
                                                priority={false}
                                            />
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-2">
                                            <ImageIcon size={48} className="opacity-40" />
                                            <span className="text-xs font-medium text-slate-400">No Image</span>
                                        </div>
                                    )}
                                    
                                    {/* Category Badge */}
                                    <div className="absolute top-3 left-3 flex gap-2">
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border backdrop-blur-md shadow-sm ${getCategoryColor(item.category || 'general')}`}>
                                            {item.category || 'general'}
                                        </span>
                                    </div>
                                    
                                    {/* Image Counter */}
                                    {imgs.length > 1 && (
                                        <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg">
                                            {imgs.length} images
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 flex flex-col justify-between py-1">
                                    <div>
                                        <div className="flex items-center gap-3 mb-3 text-slate-400 text-xs font-bold uppercase tracking-wider">
                                            {/* 3. ИСПОЛЬЗУЕМ formatDate вместо toLocaleDateString */}
                                            <span className="flex items-center gap-1"><Calendar size={14} /> {formatDate(item.publish_date)}</span>
                                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                            <span>ID: {item.id}</span>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-6 mb-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="w-5 h-5 rounded-md bg-green-100 text-green-700 flex items-center justify-center text-[9px] font-black">HY</span>
                                                    <h3 className="font-bold text-slate-800 line-clamp-1">{item.title_hy || '---'}</h3>
                                                </div>
                                                <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed pl-7">{item.content_hy || '---'}</p>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="w-5 h-5 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center text-[9px] font-black">EN</span>
                                                    <h3 className="font-bold text-slate-800 line-clamp-1">{item.title_en || '---'}</h3>
                                                </div>
                                                <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed pl-7">{item.content_en || '---'}</p>
                                            </div>
                                        </div>

                                        {/* Image Gallery Debug Component */}
                                        {imgs.length > 0 && (
                                            <NewsImageGallery
                                                urls={imgs}
                                                newsTitle={item.title_en || item.title_hy || 'Untitled'}
                                                newsId={item.id}
                                            />
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-50 md:border-none md:pt-0">
                                        <button
                                            onClick={() => openEdit(item)}
                                            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-50 hover:bg-[#253894] hover:text-white rounded-xl transition-all shadow-sm active:scale-95"
                                        >
                                            <Edit size={16} /> Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-red-500 bg-red-50 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm active:scale-95"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    })}
                </AnimatePresence>

                {filteredNews.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300">
                            <Search size={40} />
                        </div>
                        <p className="text-slate-500 font-bold text-lg">No news found</p>
                        <p className="text-slate-400 text-sm">Try adjusting filters or add a new entry</p>
                    </div>
                )}
            </div>

            {/* --- MODAL WINDOW --- */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" onClick={() => !isSubmitting && closeModal()}>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />

                        {/* Modal Content */}
                        <motion.div
                            initial={{ scale: 0.9, y: 40, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 40, opacity: 0 }}
                            transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
                            className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col relative z-10"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="bg-white px-8 py-6 border-b border-slate-100 flex justify-between items-center shrink-0">
                                <div>
                                    <h3 className="font-extrabold text-2xl text-slate-800 tracking-tight">
                                        {editingItem ? 'Edit News Entry' : 'Create New Entry'}
                                    </h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`w-2 h-2 rounded-full ${editingItem ? 'bg-orange-400' : 'bg-green-500'}`}></span>
                                        <span className="text-sm text-slate-400 font-medium">
                                            {editingItem ? 'Updating existing content' : 'Adding fresh content to the database'}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => closeModal()}
                                    disabled={isSubmitting}
                                    className="p-3 bg-slate-50 hover:bg-slate-100 rounded-full transition text-slate-400 hover:text-slate-800 disabled:opacity-50"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Error Banner */}
                            {errorMsg && (
                                <div className="px-8 pt-6">
                                    <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 text-sm font-bold border border-red-100">
                                        <AlertCircle size={20} /> {errorMsg}
                                    </div>
                                </div>
                            )}

                            {/* Scrollable Form */}
                            <form
                                ref={formRef}
                                action={async (formData) => {
                                    setIsSubmitting(true)
                                    setErrorMsg(null)
                                    try {
                                        if (selectedFiles.length > 0) {
                                            selectedFiles.forEach((file) => formData.append('images', file))
                                        }
                                        const res = editingItem
                                            ? await updateNews(editingItem.id, formData)
                                            : await createNews(formData)

                                        if (res?.success) {
                                            showToast('success', editingItem ? 'News updated successfully!' : 'News created successfully!')
                                            closeModal()
                                            setPreviews([])
                                            setExistingImages([])
                                            setSelectedFiles([])
                                            formRef.current?.reset()
                                        } else {
                                            const errMsg = res?.error || "Unknown server error"
                                            setErrorMsg(errMsg)
                                            showToast('error', errMsg)
                                        }
                                    } catch {
                                        const errMsg = "Critical connection error"
                                        setErrorMsg(errMsg)
                                        showToast('error', errMsg)
                                    } finally {
                                        setIsSubmitting(false)
                                    }
                                }}
                                className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-slate-50/30"
                            >
                                {/* Two Columns Layout */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-10">

                                    {/* HY */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="w-8 h-5 rounded bg-green-600 text-white text-[10px] font-black flex items-center justify-center shadow-md shadow-green-200">HY</div>
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Armenian Version</span>
                                        </div>
                                        <input
                                            name="title_hy"
                                            defaultValue={editingItem?.title_hy}
                                            placeholder="Վերնագիր..."
                                            className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:border-[#63A900] focus:ring-4 focus:ring-green-500/10 transition font-bold text-lg text-slate-800 shadow-sm"
                                            required
                                        />
                                        <textarea
                                            name="content_hy"
                                            defaultValue={editingItem?.content_hy}
                                            rows={8}
                                            placeholder="Տեքստ..."
                                            className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:border-[#63A900] focus:ring-4 focus:ring-green-500/10 transition resize-none leading-relaxed shadow-sm min-h-[240px]"
                                            required
                                        ></textarea>
                                    </div>

                                    {/* EN */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="w-8 h-5 rounded bg-blue-600 text-white text-[10px] font-black flex items-center justify-center shadow-md shadow-blue-200">EN</div>
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">English Version</span>
                                        </div>
                                        <input
                                            name="title_en"
                                            defaultValue={editingItem?.title_en}
                                            placeholder="Headline..."
                                            className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:border-[#253894] focus:ring-4 focus:ring-blue-500/10 transition font-bold text-lg text-slate-800 shadow-sm"
                                            required
                                        />
                                        <textarea
                                            name="content_en"
                                            defaultValue={editingItem?.content_en}
                                            rows={8}
                                            placeholder="Text..."
                                            className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:border-[#253894] focus:ring-4 focus:ring-blue-500/10 transition resize-none leading-relaxed shadow-sm min-h-[240px]"
                                            required
                                        ></textarea>
                                    </div>
                                </div>

                                {/* Settings Bar */}
                                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-8">

                                    {/* Date */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">{t.modal.date_label}</label>
                                        <div className="relative">
                                            <input
                                                name="date"
                                                type="date"
                                                defaultValue={editingItem ? new Date(editingItem.publish_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
                                                className="w-full pl-4 pr-4 py-3 bg-slate-50 hover:bg-slate-100 border-none rounded-xl outline-none focus:ring-2 focus:ring-[#253894]/20 transition font-bold text-slate-700 cursor-pointer"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* Category */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Category</label>
                                        <div className="relative">
                                            <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                                            <select
                                                name="category"
                                                defaultValue={editingItem?.category || 'general'}
                                                className="w-full pl-10 pr-4 py-3 bg-slate-50 hover:bg-slate-100 border-none rounded-xl outline-none focus:ring-2 focus:ring-[#253894]/20 transition font-bold text-slate-700 appearance-none cursor-pointer capitalize"
                                            >
                                                {CATEGORIES.map(cat => (
                                                    <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                                                ))}
                                            </select>
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none border-t-[5px] border-t-slate-400 border-x-[4px] border-x-transparent"></div>
                                        </div>
                                    </div>

                                    {/* Image Upload */}
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">{t.modal.cover_label}</label>
                                            {(previews.length > 0) && (
                                                <button type="button" onClick={clearFiles} className="text-[10px] text-red-500 font-bold hover:underline">Clear New</button>
                                            )}
                                        </div>

                                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                            {/* Existing images */}
                                            {existingImages.map((src, i) => {
                                                const normalizedSrc = typeof src === 'string'
                                                    ? (src.startsWith('http') || src.startsWith('blob') ? src : (src.startsWith('/') ? src : `/${src}`))
                                                    : null

                                                return (
                                                    <div key={`existing-${i}`} className="w-16 h-16 relative rounded-xl overflow-hidden border-2 border-slate-200 shadow-md shrink-0 bg-slate-50 hover:border-slate-300 transition group">
                                                        {normalizedSrc ? (
                                                            <RobustImage
                                                                src={normalizedSrc}
                                                                alt={`Existing ${i + 1}`}
                                                                fill
                                                                className="object-cover group-hover:scale-105 transition-transform"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                                <ImageIcon size={20} />
                                                            </div>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => removeExistingAt(i)}
                                                            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white border border-slate-200 text-slate-500 text-xs font-bold shadow-sm opacity-0 group-hover:opacity-100 transition"
                                                            aria-label="Remove image"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                )
                                            })}

                                            {/* New previews */}
                                            {previews.map((src, i) => {
                                                const normalizedSrc = typeof src === 'string'
                                                    ? (src.startsWith('http') || src.startsWith('blob') ? src : (src.startsWith('/') ? src : `/${src}`))
                                                    : null

                                                return (
                                                    <div key={`preview-${i}`} className="w-16 h-16 relative rounded-xl overflow-hidden border-2 border-slate-200 shadow-md shrink-0 bg-slate-50 hover:border-slate-300 transition group">
                                                        {normalizedSrc ? (
                                                            <RobustImage
                                                                src={normalizedSrc}
                                                                alt={`Preview ${i + 1}`}
                                                                fill
                                                                className="object-cover group-hover:scale-105 transition-transform"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                                <ImageIcon size={20} />
                                                            </div>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => removePreviewAt(i)}
                                                            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white border border-slate-200 text-slate-500 text-xs font-bold shadow-sm opacity-0 group-hover:opacity-100 transition"
                                                            aria-label="Remove image"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                )
                                            })}

                                            {/* Upload Button */}
                                            <label className="w-16 h-16 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 hover:border-blue-400 hover:text-blue-600 text-slate-400 transition shrink-0 bg-slate-50 font-bold text-xl">
                                                +
                                                <input
                                                    ref={fileInputRef}
                                                    name="images"
                                                    type="file"
                                                    multiple
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handleFileChange}
                                                />
                                            </label>
                                        </div>

                                        {/* File info */}
                                        <div className="text-[10px] text-slate-400 px-1">
                                            {existingImages.length + previews.length} image(s) loaded
                                        </div>
                                        <input type="hidden" name="existing_images_json" value={JSON.stringify(existingImages)} />
                                    </div>
                                </div>

                                {/* Hidden Submit Button */}
                                <button type="submit" className="hidden" disabled={isSubmitting} />
                            </form>

                            {/* Footer */}
                            <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-4 shrink-0">
                                <button
                                    onClick={() => closeModal()}
                                    className="px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition"
                                    disabled={isSubmitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmitClick}
                                    disabled={isSubmitting}
                                    className="bg-[#253894] text-white px-10 py-4 rounded-2xl font-bold hover:bg-[#1a2b7a] transition shadow-xl shadow-blue-900/20 flex items-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-95"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Toast Notifications */}
            <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-md">
                <AnimatePresence>
                    {toasts.map(toast => (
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
    )
}
