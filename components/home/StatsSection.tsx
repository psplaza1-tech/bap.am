"use client"

import { motion } from 'framer-motion'
import { HomeSettings } from './types'
import { Landmark, Rocket, Sparkles } from 'lucide-react'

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
        transition: { staggerChildren: 0.2 }
    }
}

export default function StatsSection({
    settings,
    lang
}: {
    settings: HomeSettings,
    lang: string
}) {
    const stats = [
        {
            value: settings.stat_1_value,
            label: lang === 'en' ? settings.stat_1_label_en : settings.stat_1_label_hy,
            icon: Landmark,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
        },
        {
            value: settings.stat_2_value,
            label: lang === 'en' ? settings.stat_2_label_en : settings.stat_2_label_hy,
            icon: Rocket,
            color: 'text-[#63A900]',
            bg: 'bg-green-50'
        },
        {
            value: settings.stat_3_value,
            label: lang === 'en' ? settings.stat_3_label_en : settings.stat_3_label_hy,
            icon: Sparkles,
            color: 'text-amber-500',
            bg: 'bg-amber-50'
        },
    ]

    return (
        <section className="py-24 bg-slate-50/50 relative overflow-hidden cv-auto">
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.2]" />

            <div className="max-w-7xl mx-auto px-4 relative z-10">
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    className="grid md:grid-cols-3 gap-8"
                >
                    {stats.map((stat, i) => (
                        <motion.div
                            key={i}
                            variants={fadeInUp}
                            className="group p-10 rounded-[2.5rem] bg-white border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
                        >
                            <div className={`absolute top-0 left-0 w-2 h-full ${stat.color.replace('text', 'bg')} opacity-0 group-hover:opacity-100 transition-opacity`} />

                            <div className="flex flex-col items-center text-center">
                                <div className={`w-16 h-16 rounded-2xl ${stat.bg} flex items-center justify-center ${stat.color} mb-8 group-hover:scale-110 transition-transform duration-500`}>
                                    <stat.icon size={32} strokeWidth={2.5} />
                                </div>
                                <div className="text-6xl font-black text-slate-900 mb-4 tracking-tighter">
                                    {stat.value}
                                </div>
                                <div className="text-slate-400 font-bold text-sm uppercase tracking-[0.2em] mb-2">{stat.label}</div>
                                <div className="w-12 h-1 bg-slate-100 rounded-full group-hover:w-24 group-hover:bg-gradient-premium transition-all duration-500" />
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    )
}

