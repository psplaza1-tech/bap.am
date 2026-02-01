"use client"

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function NewsSlider({
    images,
    title
}: {
    images: string[],
    title: string
}) {
    const normalizedImages = useMemo(() => {
        const normalize = (value: string) => {
            const trimmed = value.trim()
            if (!trimmed) return null
            if (trimmed.startsWith('http') || trimmed.startsWith('/')) return trimmed
            return `/${trimmed.replace(/^\/+/, '')}`
        }
        const cleaned = images
            .map((img) => (typeof img === 'string' ? normalize(img) : null))
            .filter((img): img is string => Boolean(img))
        return Array.from(new Set(cleaned))
    }, [images])

    const [currentIndex, setCurrentIndex] = useState(0)
    const [isPaused, setIsPaused] = useState(false)
    const containerRef = useRef<HTMLDivElement | null>(null)
    const autoplayRef = useRef<number | null>(null)
    const pauseTimeoutRef = useRef<number | null>(null)
    const touchStartX = useRef<number | null>(null)
    const touchDeltaX = useRef<number>(0)
    const imageCount = normalizedImages.length
    const safeIndex = imageCount > 0 ? currentIndex % imageCount : 0

    // Autoplay
    useEffect(() => {
        if (imageCount <= 1) return
        if (autoplayRef.current) window.clearInterval(autoplayRef.current)
        if (!isPaused) {
            autoplayRef.current = window.setInterval(() => {
                setCurrentIndex(i => (i + 1) % imageCount)
            }, 4000)
        }
        return () => {
            if (autoplayRef.current) window.clearInterval(autoplayRef.current)
            autoplayRef.current = null
        }
    }, [imageCount, isPaused])

    // Pause on hover/focus
    const onMouseEnter = () => setIsPaused(true)
    const onMouseLeave = () => setIsPaused(false)
    const onFocus = () => setIsPaused(true)
    const onBlur = () => setIsPaused(false)

    // Manual navigation with temporary pause
    const goToIndex = useCallback((idx: number) => {
        setCurrentIndex(idx)
        setIsPaused(true)
        if (pauseTimeoutRef.current) window.clearTimeout(pauseTimeoutRef.current)
        pauseTimeoutRef.current = window.setTimeout(() => setIsPaused(false), 5000)
    }, [])

    // Keyboard navigation
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (imageCount <= 1) return
            if (e.key === 'ArrowLeft') {
                goToIndex((safeIndex - 1 + imageCount) % imageCount)
            } else if (e.key === 'ArrowRight') {
                goToIndex((safeIndex + 1) % imageCount)
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [imageCount, safeIndex, goToIndex])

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
        if (Math.abs(delta) > threshold && imageCount > 1) {
            if (delta > 0) {
                goToIndex((safeIndex - 1 + imageCount) % imageCount)
            } else {
                goToIndex((safeIndex + 1) % imageCount)
            }
        }
        touchStartX.current = null
        touchDeltaX.current = 0
        setIsPaused(false)
    }

    // Preload images
    useEffect(() => {
        if (imageCount === 0) return
        normalizedImages.forEach(src => {
            try {
                const img = new window.Image()
                img.src = src
            } catch {
                // ignore
            }
        })
    }, [normalizedImages, imageCount])

    useEffect(() => {
        return () => {
            if (pauseTimeoutRef.current) window.clearTimeout(pauseTimeoutRef.current)
        }
    }, [])

    if (imageCount === 0) return null

    return (
        <div
            ref={containerRef}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            onFocus={onFocus}
            onBlur={onBlur}
            tabIndex={0}
            role="region"
            aria-label={`Image slider for ${title}`}
            className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-xl bg-gray-100"
        >
            {/* Animated active slide with smooth fade */}
            <motion.div
                key={safeIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
                className="absolute inset-0"
            >
                <Image
                    src={normalizedImages[safeIndex]}
                    alt={`Slide ${safeIndex + 1} of ${imageCount}`}
                    fill
                    className="object-cover"
                    priority
                />
            </motion.div>

            {/* Controls - only show if more than 1 image */}
            {imageCount > 1 && (
                <>
                    {/* Navigation Arrows */}
                    <motion.button
                        aria-label="Previous slide"
                        onClick={() => goToIndex((safeIndex - 1 + imageCount) % imageCount)}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white rounded-full p-3 transition-all duration-300 backdrop-blur-sm border border-white/30 hover:border-white/50 z-10"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <ChevronLeft size={20} />
                    </motion.button>
                    <motion.button
                        aria-label="Next slide"
                        onClick={() => goToIndex((safeIndex + 1) % imageCount)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white rounded-full p-3 transition-all duration-300 backdrop-blur-sm border border-white/30 hover:border-white/50 z-10"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <ChevronRight size={20} />
                    </motion.button>

                    {/* Indicator Dots */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-10">
                        {normalizedImages.map((_, idx) => (
                            <motion.button
                                key={idx}
                                onClick={() => goToIndex(idx)}
                                className={`rounded-full transition-all duration-300 ${
                                    idx === safeIndex
                                        ? 'w-8 h-2 bg-white'
                                        : 'w-2 h-2 bg-white/50 hover:bg-white/70'
                                }`}
                                aria-label={`Go to slide ${idx + 1}`}
                                whileHover={{ scale: 1.2 }}
                            />
                        ))}
                    </div>

                    {/* Gradient Overlay (bottom) */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />

                    {/* Slide Counter (top right) */}
                    <div className="absolute top-6 right-6 bg-white/20 backdrop-blur-sm text-white text-sm font-semibold px-4 py-2 rounded-full border border-white/30 z-10">
                        {safeIndex + 1} / {imageCount}
                    </div>
                </>
            )}
        </div>
    )
}
