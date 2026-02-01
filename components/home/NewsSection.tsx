"use client"

import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { format } from 'date-fns'
import { ChevronRight, ArrowUpRight, Sparkles } from 'lucide-react'
import { News } from './types'
import type { Dictionary } from '@/lib/types'
import type { Locale as DateFnsLocale } from 'date-fns'

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&q=80&w=2070'
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]

// Helper for media parsing - data is pre-parsed at server level
function parseMedia(raw: unknown): string {
    if (typeof raw === 'string' && (raw.startsWith('http') || raw.startsWith('/'))) {
        return raw
    }
    return PLACEHOLDER_IMAGE
}

const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: EASE_OUT }
    }
}

function NewsCard({ item, lang, dict, dateLocale }: { item: News, lang: string, dict: Dictionary, dateLocale: DateFnsLocale }) {
    const image = parseMedia(item.image_url)

    return (
        <motion.div
            variants={fadeInUp}
            className="group flex flex-col h-full bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-[0_32px_64px_-12px_rgba(37,56,148,0.12)] transition-all duration-500 overflow-hidden"
        >
            <div className="relative h-72 overflow-hidden">
                <motion.div
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="w-full h-full"
                >
                    {image && (image.startsWith('http') || image.startsWith('/')) && (
                        <Image
                            src={image}
                            alt={lang === 'en' ? item.title_en : item.title_hy}
                            fill
                            className="object-cover transition-transform duration-1000 group-hover:scale-110"
                            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        />
                    )}
                </motion.div>

                <div className="absolute top-6 left-6 z-20">
                    <span className="px-4 py-2 rounded-xl glass text-[#253894] text-[10px] font-black uppercase tracking-widest shadow-xl border border-white/20">
                        {format(new Date(item.publish_date), 'dd MMM yyyy', { locale: dateLocale })}
                    </span>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>

            <div className="p-8 flex flex-col flex-grow">
                <div className="flex items-center gap-2 mb-4">
                    <div className="w-1 h-1 rounded-full bg-[#63A900]" />
                    <span className="text-[10px] font-black text-[#63A900] uppercase tracking-[0.2em]">Latest Update</span>
                </div>

                <h3 className="text-2xl font-bold mb-4 line-clamp-2 leading-tight text-[#0f172a] group-hover:text-[#253894] transition-colors">
                    {lang === 'en' ? item.title_en : item.title_hy}
                </h3>

                <p className="text-slate-600 mb-6 text-sm leading-relaxed font-medium line-clamp-6 flex-grow">
                    {lang === 'en' ? item.content_en : item.content_hy}
                </p>

                <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        {format(new Date(item.publish_date), 'dd MMM', { locale: dateLocale })}
                    </span>
                    <Link
                        href={`/${lang}/news#${item.id}`}
                        className="flex items-center gap-2 text-[#253894] font-black text-xs uppercase tracking-wider hover:gap-4 transition-all w-fit group/btn"
                    >
                        {dict.news.read_more}
                        <ArrowUpRight size={18} className="group-hover/btn:rotate-45 transition-transform" />
                    </Link>
                </div>
            </div>
        </motion.div>
    )
}

export default function NewsSection({
    news,
    lang,
    dict,
    dateLocale
}: {
    news: News[],
    lang: string,
    dict: Dictionary,
    dateLocale: DateFnsLocale
}) {
    return (
        <section className="py-32 bg-gradient-to-b from-white via-slate-50/50 to-white relative overflow-hidden border-t border-slate-100 cv-auto">
            {/* Background Decoration */}
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#253894]/10 rounded-full blur-[120px]" />
            <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#63A900]/10 rounded-full blur-[120px]" />

            <div className="max-w-7xl mx-auto px-4 relative z-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={fadeInUp}
                        className="max-w-2xl"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6 border border-[#253894]/10 shadow-sm bg-white/80">
                            <Sparkles className="w-4 h-4 text-[#63A900]" />
                            <span className="text-[#253894] font-bold text-xs uppercase tracking-[0.2em]">{dict.news.title}</span>
                        </div>
                        <h2 className="text-5xl md:text-7xl font-black text-[#0f172a] mb-6 tracking-tight leading-none italic uppercase">
                            {dict.news.subtitle}
                        </h2>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <Link href={`/${lang}/news`} className="group flex items-center gap-4 bg-white px-10 py-5 rounded-2xl font-black text-[#253894] hover:bg-[#253894] hover:text-white transition-all shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-12px_rgba(37,56,148,0.25)] border border-slate-100">
                            {dict.news.all_news}
                            <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {news.length === 0 ? (
                        <div className="col-span-full py-32 text-center glass rounded-[3rem] border-dashed border-2 border-slate-200 bg-white/50">
                            <p className="text-slate-400 font-medium text-xl">{dict.news.empty}</p>
                        </div>
                    ) : (
                        news.map((item) => (
                            <NewsCard key={item.id} item={item} lang={lang} dict={dict} dateLocale={dateLocale} />
                        ))
                    )}
                </div>
            </div>
        </section>
    )
}

