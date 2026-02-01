"use client"

import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { Calendar, Clock, MapPin, ArrowUpRight } from 'lucide-react'
import { Event } from './types'
import type { Dictionary } from '@/lib/types'
import type { Locale as DateFnsLocale } from 'date-fns'

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]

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
        transition: { staggerChildren: 0.15 }
    }
}

export default function EventsSection({
    events,
    dict,
    dateLocale
}: {
    events: Event[],
    dict: Dictionary,
    dateLocale: DateFnsLocale
}) {
    const upcomingEvents = events.slice(0, 4)

    return (
        <section id="calendar" className="py-32 bg-white relative overflow-hidden cv-auto">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-[#253894]/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />

            <div className="max-w-7xl mx-auto px-4 relative z-10">
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={fadeInUp}
                    className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8"
                >
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6 border border-[#253894]/10 shadow-sm">
                            <Calendar className="w-4 h-4 text-[#253894]" />
                            <span className="text-[#253894] font-bold text-xs uppercase tracking-[0.2em]">{dict.events.title}</span>
                        </div>
                        <h2 className="text-5xl md:text-7xl font-black text-[#0f172a] mb-6 tracking-tight leading-none italic uppercase">
                            {dict.events.subtitle}
                        </h2>
                    </div>
                </motion.div>

                {events.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        className="py-20 text-center glass rounded-[3rem] border-dashed border-2 border-slate-200"
                    >
                        <p className="text-slate-400 font-medium text-lg">{dict.events.empty}</p>
                    </motion.div>
                ) : (
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        className="grid lg:grid-cols-2 gap-8"
                    >
                        {upcomingEvents.map((event) => {
                            const date = new Date(event.event_date)
                            const isToday = new Date().toDateString() === date.toDateString()

                            return (
                                <motion.div
                                    key={event.id}
                                    variants={fadeInUp}
                                    className="group relative flex gap-8 p-8 rounded-[2.5rem] bg-white border border-slate-100 shadow-sm hover:shadow-[0_20px_50px_-12px_rgba(37,56,148,0.15)] hover:border-[#253894]/10 transition-all duration-500 overflow-hidden"
                                >
                                    {/* Date Pillar */}
                                    <div className="flex-shrink-0 flex flex-col items-center justify-center w-24 h-24 rounded-3xl bg-slate-50 border border-slate-100 group-hover:bg-[#253894] group-hover:text-white transition-colors duration-500 shadow-sm">
                                        <div className="text-3xl font-black leading-none mb-1">{format(date, 'dd')}</div>
                                        <div className="text-xs font-bold uppercase tracking-widest opacity-60">{format(date, 'MMM', { locale: dateLocale })}</div>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 flex flex-col justify-center">
                                        <div className="flex items-center gap-3 mb-3">
                                            {isToday && (
                                                <span className="px-2.5 py-1 rounded bg-[#63A900] text-white text-[10px] font-black uppercase tracking-wider animate-pulse shadow-sm">
                                                    {dict.events.today}
                                                </span>
                                            )}
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-[#253894] transition-colors">
                                                {event.type || 'Meeting'}
                                            </span>
                                        </div>
                                        <h3 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-[#253894] transition-colors leading-tight">
                                            {event.title}
                                        </h3>
                                        <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-400">
                                            <div className="flex items-center gap-1.5">
                                                <Clock size={14} className="text-[#63A900]" />
                                                {format(date, 'HH:mm')}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <MapPin size={14} className="text-[#253894]" />
                                                Business Hub
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Arrow */}
                                    <div className="absolute top-8 right-8 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300">
                                        <ArrowUpRight className="text-[#63A900]" size={28} />
                                    </div>

                                    {/* Decorative Blob */}
                                    <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-[#63A900]/5 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                </motion.div>
                            )
                        })}
                    </motion.div>
                )}
            </div>
        </section>
    )
}


