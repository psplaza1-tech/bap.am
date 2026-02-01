'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import RobustImage from '@/components/RobustImage'

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200'

type NewsroomCardProps = {
  title: string
  content: string
  dateLabel: string
  categoryLabel: string
  href: string
  readLabel: string
  images: string[]
}

export default function NewsroomCard({
  title,
  content,
  dateLabel,
  categoryLabel,
  href,
  readLabel,
  images
}: NewsroomCardProps) {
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
    return cleaned.length > 0 ? cleaned : [FALLBACK_IMAGE]
  }, [images])

  const [currentIndex, setCurrentIndex] = useState(0)
  const count = normalizedImages.length
  const safeIndex = count > 0 ? currentIndex % count : 0
  const hasMany = count > 1

  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + count) % count)
  const goNext = () => setCurrentIndex((prev) => (prev + 1) % count)

  return (
    <article className="group flex flex-col h-full bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-[0_28px_70px_-18px_rgba(15,23,42,0.25)] transition-all duration-500 overflow-hidden">
      <div className="relative h-60 overflow-hidden bg-slate-100">
        <RobustImage
          src={normalizedImages[safeIndex]}
          alt={title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />

        <div className="absolute top-4 left-4 flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-white/90 backdrop-blur text-[10px] font-black uppercase tracking-[0.18em] text-[#253894] shadow-sm">
            {dateLabel}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-[#63A900]/90 text-white text-[10px] font-black uppercase tracking-[0.18em] shadow-sm">
            {categoryLabel}
          </span>
        </div>

        {hasMany && (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-slate-800 rounded-full p-2 shadow-md transition opacity-0 group-hover:opacity-100"
              aria-label="Previous image"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-slate-800 rounded-full p-2 shadow-md transition opacity-0 group-hover:opacity-100"
              aria-label="Next image"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              {normalizedImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex ? 'w-8 bg-white' : 'w-2 bg-white/60 hover:bg-white'
                  }`}
                  aria-label={`Go to image ${idx + 1}`}
                />
              ))}
            </div>
            <div className="absolute bottom-4 right-4 bg-black/50 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
              {safeIndex + 1}/{count}
            </div>
          </>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent opacity-60" />
      </div>

      <div className="p-6 flex flex-col flex-1">
        <Link href={href} className="text-xl font-extrabold text-slate-900 leading-snug line-clamp-2 hover:text-[#253894] transition-colors">
          {title}
        </Link>
        <p className="text-slate-600 text-sm leading-relaxed mt-3 line-clamp-4 flex-1">
          {content}
        </p>
        <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Newsroom</span>
          <Link
            href={href}
            className="text-[#253894] text-xs font-black uppercase tracking-[0.2em] hover:text-[#63A900] transition"
          >
            {readLabel}
          </Link>
        </div>
      </div>
    </article>
  )
}
