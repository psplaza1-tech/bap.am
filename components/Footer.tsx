"use client"

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react'
import Logo from './Logo'

const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6 }
    }
}

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
}

export default function Footer({ lang }: { lang: string }) {
    const currentYear = new Date().getFullYear()

    return (
        <footer className="relative bg-slate-900 text-white overflow-hidden">
            {/* Background decorations */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:50px_50px] opacity-[0.03]" />
            <div className="absolute -top-40 -left-40 w-80 h-80 bg-[#253894]/20 rounded-full blur-[120px]" />
            <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-[#63A900]/10 rounded-full blur-[120px]" />

            <div className="max-w-7xl mx-auto px-4 relative z-10">
                {/* Main footer content */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="py-20 grid grid-cols-1 md:grid-cols-4 gap-12"
                >
                    {/* Company info */}
                    <motion.div variants={fadeInUp} className="md:col-span-1">
                        <div className="mb-6 flex items-start gap-4">
                            <Logo className="w-20 h-20 flex-shrink-0" />
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Building tomorrow&apos;s leaders through student entrepreneurship and innovation.
                        </p>
                    </motion.div>

                    {/* Quick Links */}
                    <motion.div variants={fadeInUp}>
                        <h4 className="text-white font-black text-sm uppercase tracking-widest mb-6 flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-[#63A900]" />
                            Quick Links
                        </h4>
                        <ul className="space-y-3">
                            {['News', 'Events', 'Gallery', 'Apply'].map((item) => (
                                <li key={item}>
                                    <Link
                                        href={`/${lang}/${item.toLowerCase()}`}
                                        className="text-slate-400 hover:text-[#63A900] transition-colors text-sm font-medium group inline-flex items-center gap-2"
                                    >
                                        {item}
                                        <ArrowUpRight size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Contact Info */}
                    <motion.div variants={fadeInUp}>
                        <h4 className="text-white font-black text-sm uppercase tracking-widest mb-6 flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-[#63A900]" />
                            Contact
                        </h4>
                        <ul className="space-y-4">
                            <li className="flex gap-3 group cursor-pointer">
                                <Mail size={18} className="text-[#63A900] flex-shrink-0 group-hover:scale-110 transition-transform" />
                                <div>
                                    <p className="text-xs text-slate-500 font-medium">Email</p>
                                    <a href="mailto:info@studentbiz.am" className="text-slate-300 hover:text-[#63A900] text-sm transition-colors">
                                        info@studentbiz.am
                                    </a>
                                </div>
                            </li>
                            <li className="flex gap-3 group cursor-pointer">
                                <Phone size={18} className="text-[#63A900] flex-shrink-0 group-hover:scale-110 transition-transform" />
                                <div>
                                    <p className="text-xs text-slate-500 font-medium">Phone</p>
                                    <a href="tel:+37410555555" className="text-slate-300 hover:text-[#63A900] text-sm transition-colors">
                                        +374 (10) 555-555
                                    </a>
                                </div>
                            </li>
                            <li className="flex gap-3 group cursor-pointer">
                                <MapPin size={18} className="text-[#63A900] flex-shrink-0 group-hover:scale-110 transition-transform" />
                                <div>
                                    <p className="text-xs text-slate-500 font-medium">Location</p>
                                    <p className="text-slate-300 text-sm">Yerevan, Armenia</p>
                                </div>
                            </li>
                        </ul>
                    </motion.div>

                    {/* Social & Socials */}
                    <motion.div variants={fadeInUp}>
                        <h4 className="text-white font-black text-sm uppercase tracking-widest mb-6 flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-[#63A900]" />
                            Follow
                        </h4>
                        <div className="flex gap-3 flex-wrap">
                            {[
                                { name: 'Facebook', icon: '𝓕' },
                                { name: 'Instagram', icon: '📷' },
                                { name: 'LinkedIn', icon: '💼' },
                                { name: 'Twitter', icon: '𝕏' }
                            ].map((social) => (
                                <a
                                    key={social.name}
                                    href="#"
                                    className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#63A900] hover:border-[#63A900] transition-all group"
                                    title={social.name}
                                >
                                    <span className="text-lg group-hover:scale-110 transition-transform">{social.icon}</span>
                                </a>
                            ))}
                        </div>
                    </motion.div>
                </motion.div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                {/* Bottom footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="py-8 flex flex-col md:flex-row items-center justify-between gap-6"
                >
                    <div className="text-center md:text-left">
                        <p className="text-slate-400 text-sm font-medium">
                            © {currentYear} StudentBiz Ecosystem. All rights reserved.
                        </p>
                    </div>

                    <div className="flex items-center gap-6 text-xs text-slate-500">
                        <a href="#" className="hover:text-[#63A900] transition-colors">Privacy Policy</a>
                        <div className="w-1 h-1 rounded-full bg-slate-500" />
                        <a href="#" className="hover:text-[#63A900] transition-colors">Terms & Conditions</a>
                        <div className="w-1 h-1 rounded-full bg-slate-500" />
                        <a href="#" className="hover:text-[#63A900] transition-colors">Sitemap</a>
                    </div>
                </motion.div>
            </div>
        </footer>
    )
}
