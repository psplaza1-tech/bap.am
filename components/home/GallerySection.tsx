"use client"

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { Plus, Play, X, ChevronRight, ChevronLeft, Sparkles, ImageIcon } from 'lucide-react'
import { Gallery } from './types'
import type { Dictionary } from '@/lib/types'

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1540575861501-7c91bac3149e?auto=format&fit=crop&q=80&w=2070'
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]

// Helper for media parsing - returns array of all URLs
function parseMedia(raw: unknown): string[] {
    let items: string[] = []
    try {
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw) as unknown
                if (Array.isArray(parsed)) {
                    items = parsed
                        .map((item): string | null => {
                            if (typeof item === 'string') return item
                            if (typeof item === 'object' && item !== null && 'url' in item) {
                                const obj = item as Record<string, unknown>
                                return typeof obj.url === 'string' ? obj.url : null
                            }
                            return null
                        })
                        .filter((url): url is string => url !== null && (url.startsWith('http') || url.startsWith('/')))
                } else if (typeof parsed === 'object' && parsed !== null && 'url' in parsed) {
                    const obj = parsed as Record<string, unknown>
                    if (typeof obj.url === 'string') items = [obj.url]
                }
            } catch {
                // If JSON parse fails, treat as single URL
                if (raw.startsWith('http') || raw.startsWith('/')) items = [raw]
            }
        } else if (Array.isArray(raw)) {
            items = (raw as unknown[])
                .map((item): string | null => {
                    if (typeof item === 'string') return item
                    if (typeof item === 'object' && item !== null && 'url' in item) {
                        const obj = item as Record<string, unknown>
                        return typeof obj.url === 'string' ? obj.url : null
                    }
                    return null
                })
                .filter((url): url is string => url !== null && (url.startsWith('http') || url.startsWith('/')))
        }
    } catch {
        // fallback
    }

    return items.length > 0 ? items : [PLACEHOLDER_IMAGE]
}

const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: EASE_OUT }
    }
}

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
}

export default function GallerySection({
    gallery,
    lang,
    dict
}: {
    gallery: Gallery[],
    lang: string,
    dict: Dictionary
}) {
    const [lightbox, setLightbox] = useState<{ isOpen: boolean; images: string[]; currentIdx: number }>({
        isOpen: false,
        images: [],
        currentIdx: 0
    })

    useEffect(() => {
        if (!lightbox.isOpen) {
            document.body.style.overflow = ''
            return
        }
        const previous = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = previous
        }
    }, [lightbox.isOpen])

    const openAlbum = (mediaRaw: unknown) => {
        const images = parseMedia(mediaRaw)
        setLightbox({ isOpen: true, images, currentIdx: 0 })
    }

    const closeLightbox = () => {
        setLightbox(prev => ({ ...prev, isOpen: false }))
    }

    const nextSlide = (e?: React.MouseEvent) => {
        e?.stopPropagation()
        setLightbox(prev => ({ ...prev, currentIdx: (prev.currentIdx + 1) % prev.images.length }))
    }

    const prevSlide = (e?: React.MouseEvent) => {
        e?.stopPropagation()
        setLightbox(prev => ({ ...prev, currentIdx: (prev.currentIdx - 1 + prev.images.length) % prev.images.length }))
    }

    const featuredGallery = gallery.slice(0, 6)

    return (
        <>
            <section className="py-32 bg-slate-900 border-t border-slate-800 relative overflow-hidden cv-auto">
                {/* Background Decorations */}
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:40px_40px] opacity-[0.05]" />
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#253894]/20 rounded-full blur-[120px]" />
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#63A900]/10 rounded-full blur-[120px]" />

                <div className="max-w-7xl mx-auto px-4 relative z-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-100px" }}
                            variants={fadeInUp}
                            className="max-w-xl"
                        >
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-dark mb-6 border border-white/10 shadow-sm">
                                <Sparkles className="w-4 h-4 text-[#63A900]" />
                                <span className="text-white/80 font-bold text-xs uppercase tracking-[0.2em]">{dict.gallery.title}</span>
                            </div>
                            <h2 className="text-5xl md:text-7xl font-black mb-6 uppercase tracking-tight italic text-[#63A900] leading-none">
                                {dict.gallery.subtitle}
                            </h2>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <Link href={`/${lang}/gallery`} className="group flex items-center gap-4 bg-white/5 border border-white/10 px-10 py-5 rounded-2xl font-black text-white hover:bg-[#63A900] hover:border-[#63A900] transition-all backdrop-blur-md">
                                {dict.gallery.view_all}
                                <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </motion.div>
                    </div>

                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {featuredGallery.map((item) => {
                            const mediaUrls = parseMedia(item.media_url)
                            const firstImage = mediaUrls[0] || PLACEHOLDER_IMAGE
                            const isVideo = firstImage.toLowerCase().match(/\.(mp4|mov|webm|avi|mkv)(\?|$)/i)

                            return (
                                <motion.div
                                    key={item.id}
                                    variants={fadeInUp}
                                    onClick={() => openAlbum(item.media_url)}
                                    className="group relative aspect-[4/3] rounded-[2.5rem] overflow-hidden cursor-pointer bg-slate-800 shadow-2xl"
                                >
                                    {firstImage && (firstImage.startsWith('http') || firstImage.startsWith('/')) && (
                                        isVideo ? (
                                            <video
                                                src={firstImage}
                                                className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity duration-1000"
                                                preload="metadata"
                                                onLoadedMetadata={(e) => {
                                                    const video = e.currentTarget
                                                    video.currentTime = 0
                                                }}
                                            />
                                        ) : (
                                            <Image
                                                src={firstImage}
                                                alt={item.caption}
                                                fill
                                                className="object-cover transition-transform duration-1000 group-hover:scale-110 opacity-70 group-hover:opacity-100"
                                                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                            />
                                        )
                                    )}

                                    {/* Overlay Gradient */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500" />

                                    {/* Play button overlay for videos */}
                                    {isVideo && (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:bg-[#63A900] group-hover:scale-110 transition-all duration-300 border border-white/20">
                                                <Play className="fill-white text-white" size={40} />
                                            </div>
                                        </div>
                                    )}

                                    {/* Caption Overlay */}
                                    <div className="absolute inset-x-0 bottom-0 p-8 transform translate-y-6 group-hover:translate-y-0 transition-transform duration-500">
                                        <div className="flex items-center gap-2 text-[#63A900] font-black text-[10px] uppercase tracking-widest mb-2 opacity-0 group-hover:opacity-100 transition-opacity delay-100">
                                            {item.type === 'video' ? <Play size={14} className="fill-[#63A900]" /> : <ImageIcon size={14} />}
                                            {item.type === 'video' ? 'Video' : 'Gallery'}
                                        </div>
                                        <h3 className="text-white font-bold text-xl line-clamp-2 leading-tight">
                                            {item.caption}
                                        </h3>
                                    </div>

                                    {/* Counter/Plus Badge */}
                                    <div className="absolute top-6 right-6 w-12 h-12 rounded-2xl glass-dark border border-white/10 flex items-center justify-center group-hover:bg-[#63A900] group-hover:scale-110 transition-all duration-300 shadow-xl overflow-hidden">
                                        {mediaUrls.length > 1 ? (
                                            <span className="text-white font-black text-sm">{mediaUrls.length}</span>
                                        ) : item.type === 'video' ? (
                                            <Play className="fill-white" size={20} />
                                        ) : (
                                            <Plus className="text-white" size={24} />
                                        )}
                                    </div>
                                </motion.div>
                            )
                        })}
                    </motion.div>
                </div>
            </section>

            {/* Lightbox */}
            <AnimatePresence>
                {lightbox.isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/98 backdrop-blur-2xl flex items-center justify-center p-4 md:p-10"
                        onClick={closeLightbox}
                    >
                        <button onClick={closeLightbox} className="absolute top-8 right-8 text-white/50 hover:text-white transition-all hover:rotate-90">
                            <X size={40} />
                        </button>

                        {lightbox.images.length > 1 && (
                            <>
                                <button onClick={prevSlide} className="absolute left-8 p-4 rounded-full bg-white/5 hover:bg-[#63A900] transition-all text-white border border-white/10 backdrop-blur-md">
                                    <ChevronLeft size={30} />
                                </button>
                                <button onClick={nextSlide} className="absolute right-8 p-4 rounded-full bg-white/5 hover:bg-[#63A900] transition-all text-white border border-white/10 backdrop-blur-md">
                                    <ChevronRight size={30} />
                                </button>
                            </>
                        )}

                        <div className="relative w-full h-full max-w-6xl max-h-[80vh]" onClick={e => e.stopPropagation()}>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={lightbox.currentIdx}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 1.05 }}
                                    transition={{ duration: 0.4 }}
                                    className="w-full h-full relative rounded-3xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)]"
                                >
                                    {lightbox.images[lightbox.currentIdx] && (lightbox.images[lightbox.currentIdx].startsWith('http') || lightbox.images[lightbox.currentIdx].startsWith('/')) && (
                                        lightbox.images[lightbox.currentIdx].toLowerCase().match(/\.(mp4|mov|webm|avi|mkv)(\?|$)/i) ? (
                                            <video
                                                src={lightbox.images[lightbox.currentIdx]}
                                                className="w-full h-full object-cover"
                                                controls
                                                autoPlay
                                                preload="metadata"
                                            />
                                        ) : (
                                            <Image
                                                src={lightbox.images[lightbox.currentIdx]}
                                                alt="Gallery"
                                                fill
                                                className="object-cover"
                                                sizes="(min-width: 1024px) 1024px, 100vw"
                                            />
                                        )
                                    )}
                                </motion.div>
                            </AnimatePresence>

                            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 flex gap-3">
                                {lightbox.images.map((_, i) => (
                                    <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === lightbox.currentIdx ? 'w-12 bg-[#63A900]' : 'w-2 bg-white/20'}`} />
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
