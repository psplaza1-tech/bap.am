"use client"

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, Sparkles, TrendingUp, Users } from 'lucide-react'
import { HomeSettings } from './types'
import Image from 'next/image'
import type { Dictionary } from '@/lib/types'

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15,
            delayChildren: 0.2
        }
    }
}

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease: EASE_OUT }
    }
}

export default function HeroSection({
    settings,
    lang,
    dict
}: {
    settings: HomeSettings,
    lang: string,
    dict: Dictionary
}) {
    const sliderImages = useMemo(() => {
        let images: string[] = []

        try {
            if (Array.isArray(settings.slider_images)) {
                images = settings.slider_images
                    .filter((item): item is string => typeof item === 'string' && item.startsWith('http'))

                if (images.length === 0) {
                    images = settings.slider_images
                        .map(item => {
                            if (typeof item === 'string') return item
                            if (typeof item === 'object' && item !== null && 'url' in item) {
                                const obj = item as Record<string, unknown>
                                return typeof obj.url === 'string' ? obj.url : null
                            }
                            return null
                        })
                        .filter((url): url is string => typeof url === 'string' && (url.startsWith('http') || url.startsWith('/')))
                }
            } else if (typeof settings.slider_images === 'string') {
                const parsed = JSON.parse(settings.slider_images) as unknown
                if (Array.isArray(parsed)) {
                    images = parsed
                        .filter((item): item is string => typeof item === 'string' && (item.startsWith('http') || item.startsWith('/')))

                    if (images.length === 0) {
                        images = parsed
                            .map(item => {
                                if (typeof item === 'string') return item
                                if (typeof item === 'object' && item !== null && 'url' in item) {
                                    const obj = item as Record<string, unknown>
                                    return typeof obj.url === 'string' ? obj.url : null
                                }
                                return null
                            })
                            .filter((url): url is string => typeof url === 'string' && (url.startsWith('http') || url.startsWith('/')))
                    }
                }
            }
        } catch (error) {
            if (process.env.NODE_ENV === 'development') {
                console.log('Slider images parse fallback:', error)
            }
            images = []
        }

        return images
    }, [settings.slider_images])

    // Carousel state: rotate through sliderImages client-side with accessibility
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isPaused, setIsPaused] = useState(false)
    const containerRef = useRef<HTMLDivElement | null>(null)
    const autoplayRef = useRef<number | null>(null)
    const touchStartX = useRef<number | null>(null)
    const touchDeltaX = useRef<number>(0)

    const sliderLength = sliderImages.length
    const safeIndex = sliderLength > 0 ? currentIndex % sliderLength : 0
    const resolveHref = (href: string, fallback: string) => {
        const target = href && href.trim().length > 0 ? href : fallback
        return target.includes('{lang}') ? target.replace('{lang}', lang) : target
    }
    const fallbackCardTitle = lang === 'en' ? 'StudentBiz' : 'StudentBiz'
    const fallbackCardSubtitle = lang === 'en' ? 'Your Success Platform' : 'Քո հաջողության հարթակը'
    const heroCardTitle = (lang === 'en' ? settings.hero_card_title_en : settings.hero_card_title_hy) || fallbackCardTitle
    const heroCardSubtitle = (lang === 'en' ? settings.hero_card_subtitle_en : settings.hero_card_subtitle_hy) || fallbackCardSubtitle
    const heroCardLogoSrc = typeof settings.hero_card_logo_url === 'string'
        && (settings.hero_card_logo_url.startsWith('http') || settings.hero_card_logo_url.startsWith('/'))
        ? settings.hero_card_logo_url
        : ''

    // Autoplay
    useEffect(() => {
        if (sliderLength <= 1) return
        // clear existing
        if (autoplayRef.current) window.clearInterval(autoplayRef.current)
        if (!isPaused) {
            autoplayRef.current = window.setInterval(() => {
                setCurrentIndex(i => (i + 1) % sliderLength)
            }, 5000)
        }
        return () => {
            if (autoplayRef.current) window.clearInterval(autoplayRef.current)
            autoplayRef.current = null
        }
    }, [sliderLength, isPaused])

    // Temporary pause timeout ref for manual controls
    const pauseTimeoutRef = useRef<number | null>(null)

    const goToIndex = useCallback((idx: number) => {
        setCurrentIndex(idx)
        setIsPaused(true)
        if (pauseTimeoutRef.current) window.clearTimeout(pauseTimeoutRef.current)
        pauseTimeoutRef.current = window.setTimeout(() => setIsPaused(false), 6000)
    }, [])

    useEffect(() => {
        return () => {
            if (pauseTimeoutRef.current) window.clearTimeout(pauseTimeoutRef.current)
        }
    }, [])

    // Keyboard navigation
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (sliderLength <= 1) return
            if (e.key === 'ArrowLeft') {
                goToIndex((safeIndex - 1 + sliderLength) % sliderLength)
            } else if (e.key === 'ArrowRight') {
                goToIndex((safeIndex + 1) % sliderLength)
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [sliderLength, safeIndex, goToIndex])

    // Touch / swipe handlers
    function onTouchStart(e: React.TouchEvent) {
        touchStartX.current = e.touches[0].clientX
        touchDeltaX.current = 0
        setIsPaused(true)
    }

    function onTouchMove(e: React.TouchEvent) {
        if (touchStartX.current == null) return
        touchDeltaX.current = e.touches[0].clientX - touchStartX.current
    }

    function onTouchEnd() {
        const delta = touchDeltaX.current
        const threshold = 50
        if (Math.abs(delta) > threshold && sliderLength > 1) {
            if (delta > 0) {
                goToIndex((safeIndex - 1 + sliderLength) % sliderLength)
            } else {
                goToIndex((safeIndex + 1) % sliderLength)
            }
        }
        touchStartX.current = null
        touchDeltaX.current = 0
        setIsPaused(false)
    }

    // Preload only the next image to reduce bandwidth/LCP impact
    useEffect(() => {
        if (sliderLength <= 1) return
        const nextIndex = (safeIndex + 1) % sliderLength
        const nextSrc = sliderImages[nextIndex]
        if (!nextSrc) return
        try {
            const img = new window.Image()
            img.src = nextSrc
        } catch {
            // ignore
        }
    }, [sliderImages, sliderLength, safeIndex])

    const featuredImage = sliderLength > 0 ? sliderImages[safeIndex] : 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=2070'
    const headingClass = lang === 'hy'
        ? 'text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl leading-[1.08] tracking-tight'
        : 'text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[4.5rem] leading-[1.05] tracking-tight'

    return (
        <section className="relative min-h-screen min-h-[100svh] flex items-center justify-center pt-24 sm:pt-32 pb-16 sm:pb-20 overflow-hidden bg-white">
            {/* Background Elements */}
            <div className="absolute inset-0 z-0 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#f4f7ff] via-white to-[#f3fff2]" />
                <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(37,56,148,0.2),transparent_65%)] blur-2xl" />
                <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(99,169,0,0.2),transparent_65%)] blur-2xl" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(37,56,148,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(37,56,148,0.06)_1px,transparent_1px)] bg-[size:56px_56px] opacity-15 sm:opacity-25" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
                <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 md:gap-12 lg:gap-20 items-center">

                    {/* Content Column */}
                    <motion.div
                        className="order-1 lg:order-1 text-center lg:text-left w-full max-w-[560px] mx-auto lg:mx-0"
                        variants={staggerContainer}
                        initial="hidden"
                        animate="visible"
                    >
                        {/* Badge */}
                        <motion.div variants={itemVariants} className="mb-6 flex justify-center lg:justify-start">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/60 bg-white/70 backdrop-blur shadow-md">
                                <Sparkles size={16} className="text-[#253894]" />
                                <span className="text-[11px] sm:text-xs font-black uppercase tracking-[0.3em] text-slate-700">
                                    {lang === 'en'
                                        ? (settings.hero_badge_en || dict.hero?.badge || 'StudentBiz Ecosystem')
                                        : (settings.hero_badge_hy || dict.hero?.badge || 'StudentBiz Էկոհամակարգ')}
                                </span>
                            </div>
                        </motion.div>

                        {/* Heading */}
                        <motion.h1 variants={itemVariants} className={`${headingClass} font-black text-slate-950 mb-6 text-center lg:text-left break-words max-w-[360px] sm:max-w-xl lg:max-w-none mx-auto lg:mx-0`}>
                            <span className="block text-slate-950 mb-5">
                                {lang === 'en' ? settings.hero_title_en : settings.hero_title_hy || 'Ստեղծիր քո'}
                            </span>
                            <span className="relative block pb-4">
                                <span className="relative block bg-gradient-to-r from-[#253894] to-[#63A900] bg-clip-text text-transparent pb-4 ">
                                    {lang === 'en' ? settings.hero_subtitle_en : settings.hero_subtitle_hy || 'Ապագա Բիզնեսը'}
                                </span>
                                <span className="absolute left-1/2 -translate-x-1/2 lg:left-0 lg:translate-x-0 -bottom-2 h-[3px] w-24 bg-[#63A900]" aria-hidden="true" />
                            </span>
                        </motion.h1>

                        {/* Description */}
                        <motion.p variants={itemVariants} className="text-base sm:text-lg md:text-xl text-slate-700 mb-9 max-w-[360px] sm:max-w-xl lg:max-w-2xl leading-relaxed font-medium mx-auto lg:mx-0 text-center lg:text-left break-words">
                            {lang === 'en' ? (settings.hero_desc_en || 'Join Armenia\'s largest student business community. Get funding, mentorship, and grow your startup.') : (settings.hero_desc_hy || 'Միացեք Հայաստանի ամենամեծ ուսանողական բիզնես համայնքին։ Ստացեք ֆինանսավորում, մենթորների աջակցություն և զարգացրեք ձեր ստարտափը։')}
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 mb-10 justify-center lg:justify-start items-center sm:items-stretch w-full max-w-[360px] sm:max-w-none mx-auto lg:mx-0">
                            <Link 
                                href={resolveHref(settings.hero_cta_primary_href, `/${lang}/apply`)}
                                className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#253894] to-[#63A900] text-white px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl font-bold text-xs sm:text-sm hover:shadow-xl transition-all duration-300 shadow-lg active:scale-95 w-full max-w-[320px] sm:max-w-none sm:w-auto text-center whitespace-normal leading-tight mx-auto sm:mx-0"
                            >
                                {lang === 'en'
                                    ? (settings.hero_cta_primary_label_en || dict.hero?.cta_primary || 'Get Started')
                                    : (settings.hero_cta_primary_label_hy || dict.hero?.cta_primary || 'Get Started')}
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                            
                            <Link 
                                href={resolveHref(settings.hero_cta_secondary_href, `/${lang}#calendar`)}
                                className="inline-flex items-center justify-center gap-2 border border-white/70 bg-white/70 text-slate-800 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl font-bold text-xs sm:text-sm hover:bg-white transition-all duration-300 shadow-sm w-full max-w-[320px] sm:max-w-none sm:w-auto text-center whitespace-normal leading-tight mx-auto sm:mx-0"
                            >
                                {lang === 'en'
                                    ? (settings.hero_cta_secondary_label_en || dict.hero?.cta_secondary || 'Explore Events')
                                    : (settings.hero_cta_secondary_label_hy || dict.hero?.cta_secondary || 'Explore Events')}
                            </Link>
                        </motion.div>

                        {/* Stats Row */}
                        <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-slate-200 pt-8 text-center sm:text-left justify-items-center sm:justify-items-start">
                            <div className="group">
                                <div className="flex items-center gap-2 mb-2 justify-center sm:justify-start">
                                    <TrendingUp size={20} className="text-[#63A900]" />
                                    <span className="text-xl sm:text-2xl font-black text-slate-900">{settings.stat_1_value || '50+'}</span>
                                </div>
                                <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-[0.2em]">{lang === 'en' ? (settings.stat_1_label_en || 'Partner Colleges') : (settings.stat_1_label_hy || 'Գործընկեր Կոլեջներ')}</p>
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-2 justify-center sm:justify-start">
                                    <Users size={20} className="text-[#63A900]" />
                                    <span className="text-xl sm:text-2xl font-black text-slate-900">{settings.stat_2_value || '1000+'}</span>
                                </div>
                                <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-[0.2em]">{lang === 'en' ? (settings.stat_2_label_en || 'Active Members') : (settings.stat_2_label_hy || 'Ակտիվ անդամներ')}</p>
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-2 justify-center sm:justify-start">
                                    <TrendingUp size={20} className="text-[#63A900]" />
                                    <span className="text-xl sm:text-2xl font-black text-slate-900">{settings.stat_3_value || '200+'}</span>
                                </div>
                                <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-[0.2em]">{lang === 'en' ? (settings.stat_3_label_en || 'Startups') : (settings.stat_3_label_hy || 'Ստարտափներ')}</p>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* Image Column */}
                    <motion.div
                        className="order-2 lg:order-2 relative max-w-[420px] sm:max-w-md lg:max-w-none mx-auto lg:mx-0 w-full"
                        initial={{ opacity: 0, scale: 0.95, x: 20 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.3 }}
                    >
                        <div
                            ref={containerRef}
                            onTouchStart={onTouchStart}
                            onTouchMove={onTouchMove}
                            onTouchEnd={onTouchEnd}
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                            onFocus={() => setIsPaused(true)}
                            onBlur={() => setIsPaused(false)}
                            tabIndex={0}
                            role="region"
                            aria-label={lang === 'en' ? 'Homepage slider' : 'Գլխավոր էջի սլայդեր'}
                            className="relative aspect-[4/5] sm:aspect-[9/11] max-h-[70vh] sm:max-h-none w-full rounded-3xl overflow-hidden shadow-2xl"
                        >
                            {/* Animated active slide */}
                            {sliderLength > 0 ? (
                                <motion.div
                                    key={safeIndex}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.8, ease: 'easeInOut' }}
                                    className="absolute inset-0"
                                >
                                    <Image
                                        src={sliderImages[safeIndex]}
                                        alt={`Slide ${safeIndex + 1}`}
                                        fill
                                        className="object-cover"
                                        priority={safeIndex === 0}
                                        sizes="(min-width: 1024px) 520px, (min-width: 640px) 420px, 90vw"
                                    />
                                </motion.div>
                            ) : (
                                <Image
                                    src={featuredImage}
                                    alt="StudentBiz Community"
                                    fill
                                    className="object-cover"
                                    priority
                                    sizes="(min-width: 1024px) 520px, (min-width: 640px) 420px, 90vw"
                                />
                            )}

                            {/* Arrows */}
                            {sliderLength > 1 && (
                                <>
                                    <motion.button 
                                        aria-label="Previous" 
                                        onClick={() => goToIndex((safeIndex - 1 + sliderLength) % sliderLength)} 
                                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white rounded-full p-3 transition-all duration-300 backdrop-blur-sm border border-white/30 hover:border-white/50"
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <span className="text-lg">&#8249;</span>
                                    </motion.button>
                                    <motion.button 
                                        aria-label="Next" 
                                        onClick={() => goToIndex((safeIndex + 1) % sliderLength)} 
                                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white rounded-full p-3 transition-all duration-300 backdrop-blur-sm border border-white/30 hover:border-white/50"
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <span className="text-lg">&#8250;</span>
                                    </motion.button>
                                    {/* Dots */}
                                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
                                        {sliderImages.map((_, idx) => (
                                            <motion.button 
                                                key={idx} 
                                                onClick={() => goToIndex(idx)} 
                                                className={`rounded-full transition-all duration-300 ${idx === safeIndex ? 'w-8 h-2 bg-white' : 'w-2 h-2 bg-white/50 hover:bg-white/70'}`} 
                                                aria-label={`Go to slide ${idx + 1}`}
                                                whileHover={{ scale: 1.2 }}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                            
                            {/* Gradient Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#253894]/60 via-[#253894]/20 to-transparent" />

                            {/* Floating Card */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.8, duration: 0.6 }}
                                className="absolute bottom-6 left-6 right-6 glass rounded-2xl p-5 border border-white/30 hidden sm:flex"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#253894] to-[#63A900] flex items-center justify-center text-white font-black shrink-0 relative overflow-hidden">
                                        {heroCardLogoSrc ? (
                                            <Image src={heroCardLogoSrc} alt={heroCardTitle} fill className="object-contain p-2" sizes="48px" />
                                        ) : (
                                            <span className="text-white font-black">S</span>
                                        )}
                                    </div>
                                    <div className="text-white">
                                        <p className="font-bold text-sm">{heroCardTitle}</p>
                                        <p className="text-xs text-white/80">{heroCardSubtitle}</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Decorative Border */}
                            <div className="absolute -z-10 inset-0 rounded-3xl border-2 border-[#63A900]/20 translate-x-3 translate-y-3" />
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    )
}
