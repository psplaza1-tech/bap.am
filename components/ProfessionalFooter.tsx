'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react'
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
        transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
}

type FooterLinkConfig = {
    id: string
    href: string
    label_en: string
    label_hy: string
    enabled: boolean
}

type FooterColumnConfig = {
    id: string
    title_en: string
    title_hy: string
    links: FooterLinkConfig[]
}

type FooterConfig = {
    intro_en: string
    intro_hy: string
    columns: FooterColumnConfig[]
    contacts?: FooterContactConfig[]
    legal?: FooterLegalConfig
}

type FooterContactConfig = {
    id: string
    label_en: string
    label_hy: string
    value_en: string
    value_hy: string
    href: string
    enabled: boolean
}

type FooterLegalConfig = {
    copyright_en: string
    copyright_hy: string
    links: FooterLinkConfig[]
}

export default function ProfessionalFooter({
    logoUrls,
    footerConfig,
    contactEmail,
    socialLinks,
    langOverride
}: {
    logoUrls?: string[] | null
    footerConfig?: FooterConfig | null
    contactEmail?: string | null
    socialLinks?: { facebook?: string; instagram?: string; linkedin?: string } | null
    langOverride?: 'en' | 'hy'
}) {
    const currentYear = new Date().getFullYear()
    const pathname = usePathname()
    const segment = pathname?.split('/')[1] || 'en'
    const lang = langOverride || (segment === 'hy' || segment === 'en' ? segment : 'en')
    const withLang = (path: string) => `/${lang}${path}`
    const resolveHref = (href: string) => (href.includes('{lang}') ? href.replace('{lang}', lang) : href)

    const defaultIntroEn =
        'A national platform for student entrepreneurship, partnerships, and innovation. Structured programs, measurable outcomes, and a trusted ecosystem.'
    const defaultIntroHy =
        'Ազգային հարթակ՝ ուսանողական ձեռներեցության, գործընկերությունների և նորարարության համար։ Կազմակերպված ծրագրեր, չափելի արդյունքներ և վստահելի էկոհամակարգ։'

    const defaultFooterLinks = [
        {
            title: lang === 'hy' ? 'Հարթակ' : 'Platform',
            links: [
                { name: lang === 'hy' ? 'Ծրագրեր' : 'Programs', href: withLang('/apply') },
                { name: lang === 'hy' ? 'Նորություններ' : 'Newsroom', href: withLang('/news') },
                { name: lang === 'hy' ? 'Ապահովություն' : 'Security', href: withLang('/policy') }
            ]
        },
        {
            title: lang === 'hy' ? 'Կազմակերպություն' : 'Company',
            links: [
                { name: lang === 'hy' ? 'Մեր մասին' : 'About Us', href: withLang('/about') },
                { name: lang === 'hy' ? 'Կապ' : 'Contact', href: withLang('/contact') },
                { name: lang === 'hy' ? 'Կարիերա' : 'Careers', href: withLang('/contact') }
            ]
        },
        {
            title: lang === 'hy' ? 'Ռեսուրսներ' : 'Resources',
            links: [
                { name: lang === 'hy' ? 'Փաստաթղթեր' : 'Documentation', href: withLang('/news') },
                { name: lang === 'hy' ? 'Աջակցություն' : 'Support', href: withLang('/contact') },
                { name: lang === 'hy' ? 'Կապ' : 'Contact', href: withLang('/contact') }
            ]
        }
    ]

    const fallbackHyTitles: Record<string, string> = {
        platform: 'Հարթակ',
        company: 'Կազմակերպություն',
        resources: 'Ռեսուրսներ'
    }

    const fallbackHyLinks: Record<string, string> = {
        programs: 'Ծրագրեր',
        newsroom: 'Նորություններ',
        security: 'Ապահովություն',
        about: 'Մեր մասին',
        contact: 'Կապ',
        contact2: 'Կապ',
        careers: 'Կարիերա',
        docs: 'Փաստաթղթեր',
        support: 'Աջակցություն',
        privacy: 'Գաղտնիության քաղաքականություն',
        terms: 'Ծառայության պայմաններ',
        sitemap: 'Կայքի քարտեզ'
    }

    const fallbackHyContacts: Record<string, string> = {
        email: 'Էլ․ փոստ',
        phone: 'Հեռախոս',
        location: 'Հասցե'
    }

    const footerLinks = footerConfig?.columns?.length
        ? footerConfig.columns.map((column) => ({
            title: lang === 'hy'
                ? (column.title_hy || fallbackHyTitles[column.id] || column.title_en)
                : column.title_en,
            links: column.links
                .filter((link) => link.enabled)
                .map((link) => ({
                    name: lang === 'hy'
                        ? (link.label_hy || fallbackHyLinks[link.id] || link.label_en)
                        : link.label_en,
                    href: resolveHref(link.href)
                }))
        }))
        : defaultFooterLinks

    const resolvedSocial = socialLinks || {}
    const socialIcons = [
        {
            label: 'LinkedIn',
            href: resolvedSocial.linkedin || '#',
            viewBox: '0 0 24 24',
            path: 'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zm-9.5 8.5V19H7v-7.5h2.5zm-1.25-1.06a1.44 1.44 0 1 1 0-2.88 1.44 1.44 0 0 1 0 2.88zM19 19h-2.5v-4.1c0-1-.02-2.28-1.39-2.28-1.39 0-1.6 1.08-1.6 2.2V19h-2.5v-7.5h2.4v1.03h.03c.33-.62 1.15-1.28 2.37-1.28 2.53 0 3 1.67 3 3.84V19z'
        },
        {
            label: 'Facebook',
            href: resolvedSocial.facebook || '#',
            viewBox: '0 0 24 24',
            path: 'M13.5 9H16l-.5 3h-2v8h-3v-8H8V9h2.5V7.5C10.5 5.57 11.57 4 14 4h2v3h-1.5c-.55 0-1 .45-1 1V9z'
        },
        {
            label: 'Instagram',
            href: resolvedSocial.instagram || '#',
            viewBox: '0 0 24 24',
            path: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM12 10a3 3 0 1 1 0 6 3 3 0 0 1 0-6z'
        },
        {
            label: 'X',
            href: '#',
            viewBox: '0 0 24 24',
            path: 'M18.244 2H21l-6.54 7.47L22 22h-6.7l-4.62-6.03L5.5 22H2.7l7.02-8.02L2 2h6.86l4.17 5.47L18.244 2zm-1.17 18h1.85L7.02 4h-1.9l12 16z'
        }
    ]
    const visibleSocials = socialIcons.filter((item) => item.href && item.href !== '#')

    const defaultContacts: FooterContactConfig[] = [
        {
            id: 'email',
            label_en: 'Email',
            label_hy: 'Էլ․ հասցե',
            value_en: contactEmail || 'info@studentbiz.am',
            value_hy: contactEmail || 'info@studentbiz.am',
            href: `mailto:${contactEmail || 'info@studentbiz.am'}`,
            enabled: true
        },
        {
            id: 'phone',
            label_en: 'Phone',
            label_hy: 'Հեռախոս',
            value_en: '+374 (10) 555-555',
            value_hy: '+374 (10) 555-555',
            href: 'tel:+37410555555',
            enabled: true
        },
        {
            id: 'location',
            label_en: 'Location',
            label_hy: 'Հասցե',
            value_en: 'Yerevan, Armenia',
            value_hy: 'Երևան, Հայաստան',
            href: '/{lang}/contact',
            enabled: true
        }
    ]

    const contacts = (footerConfig?.contacts?.length ? footerConfig.contacts : defaultContacts)
        .filter((item) => item.enabled)
        .map((item) => {
            const label = lang === 'hy'
                ? (item.label_hy || fallbackHyContacts[item.id] || item.label_en)
                : item.label_en
            const value = (lang === 'hy' ? (item.value_hy || item.value_en) : item.value_en) || item.value_en || item.value_hy
            const fallbackHref = item.id === 'email'
                ? `mailto:${value || contactEmail || 'info@studentbiz.am'}`
                : item.id === 'phone'
                    ? `tel:${(value || '').replace(/[^\d+]/g, '')}`
                    : withLang('/contact')
            const href = item.href ? resolveHref(item.href) : fallbackHref
            return { ...item, label, value, href }
        })
        .filter((item) => item.value || item.href)

    const defaultLegal: FooterLegalConfig = {
        copyright_en: '(c) {year} StudentBiz Ecosystem. All rights reserved.',
        copyright_hy: '(c) {year} StudentBiz Ecosystem. Բոլոր իրավունքները պաշտպանված են։',
        links: [
            { id: 'privacy', href: '/{lang}/policy', label_en: 'Privacy Policy', label_hy: 'Գաղտնիության քաղաքականություն', enabled: true },
            { id: 'terms', href: '/{lang}/policy', label_en: 'Terms of Service', label_hy: 'Օգտագործման պայմաններ', enabled: true },
            { id: 'sitemap', href: '/{lang}', label_en: 'Sitemap', label_hy: 'Կայքի քարտեզ', enabled: true }
        ]
    }

    const legal = footerConfig?.legal || defaultLegal
    const legalLinks = legal.links
        .filter((link) => link.enabled && link.href)
        .map((link) => ({
            href: resolveHref(link.href),
            label: lang === 'hy'
                ? (link.label_hy || fallbackHyLinks[link.id] || link.label_en)
                : link.label_en
        }))
    const copyrightText = (lang === 'hy' ? (legal.copyright_hy || legal.copyright_en) : legal.copyright_en)
        .replace('{year}', String(currentYear))

    return (
        <footer className="relative bg-slate-950 text-white overflow-hidden border-t border-slate-800 cv-auto">
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,56,148,0.2),transparent_60%)]"></div>
                <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(2,6,23,0.4),rgba(2,6,23,0.9))]"></div>
            </div>

            <div className="relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 mb-12 sm:mb-16"
                    >
                        <motion.div variants={fadeInUp} className="lg:col-span-2">
                            <div className="mb-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="flex items-center gap-4 flex-nowrap overflow-x-auto">
                                        {(logoUrls && logoUrls.length > 0 ? logoUrls : [null]).map((src, idx) => (
                                            <div key={`${src ?? 'default'}-${idx}`} className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 flex-shrink-0">
                                                <Logo
                                                    className="w-full h-full object-contain"
                                                    src={src || undefined}
                                                    alt={lang === 'hy' ? 'Լոգո' : 'Logo'}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <p className="text-slate-300 text-sm leading-relaxed mb-6 max-w-md break-words">
                                {footerConfig
                                    ? (lang === 'hy'
                                        ? (footerConfig.intro_hy || defaultIntroHy || footerConfig.intro_en)
                                        : (footerConfig.intro_en || defaultIntroEn))
                                    : (lang === 'hy' ? defaultIntroHy : defaultIntroEn)}
                            </p>
                            <div className="flex gap-3">
                                {visibleSocials.map((social) => (
                                    <motion.a
                                        key={social.label}
                                        href={social.href}
                                        whileHover={{ scale: 1.05, y: -2 }}
                                        className="w-11 h-11 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/30 flex items-center justify-center transition-all duration-300"
                                        title={social.label}
                                    >
                                        <svg
                                            viewBox={social.viewBox}
                                            className="w-5 h-5 text-white"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path d={social.path} />
                                        </svg>
                                    </motion.a>
                                ))}
                            </div>
                        </motion.div>

                        {footerLinks.map((column) => (
                            <motion.div key={column.title} variants={fadeInUp} className="min-w-0">
                                <h4 className="font-black text-xs uppercase tracking-[0.3em] mb-6 flex items-center gap-2 break-words">
                                    <span className="w-1 h-1 rounded-full bg-[#63A900]"></span>
                                    {column.title}
                                </h4>
                                <ul className="space-y-3 min-w-0">
                                    {column.links.map((link) => (
                                        <li key={link.name}>
                                            <Link
                                                href={link.href}
                                                className="text-slate-400 hover:text-white transition-colors text-sm font-medium inline-flex items-center gap-2 group break-words"
                                            >
                                                {link.name}
                                                <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        ))}
                    </motion.div>

                    <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                        className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mb-8 origin-left"
                    />

                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-12"
                    >
                        {contacts.map((contact, index) => {
                            const Icon = contact.id === 'email' ? Mail : contact.id === 'phone' ? Phone : MapPin
                            return (
                                <motion.a
                                    key={index}
                                    variants={fadeInUp}
                                    href={contact.href}
                                    className="group flex gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/30 transition-all duration-300 min-w-0"
                                >
                                    <Icon className="w-5 h-5 text-white flex-shrink-0 group-hover:scale-110 transition-transform" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">{contact.label}</p>
                                        <p className="text-slate-200 font-semibold group-hover:text-white transition-colors break-words">{contact.value}</p>
                                    </div>
                                </motion.a>
                            )
                        })}
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.6 }}
                        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-8 border-t border-white/10"
                    >
                        <p className="text-sm text-slate-400 font-medium">
                            {copyrightText}
                        </p>
                        {legalLinks.length > 0 && (
                            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                                {legalLinks.map((link, idx) => (
                                    <div key={`${link.href}-${idx}`} className="flex items-center gap-4">
                                        <Link href={link.href} className="hover:text-white transition-colors">
                                            {link.label}
                                        </Link>
                                        {idx < legalLinks.length - 1 && (
                                            <div className="w-1 h-1 rounded-full bg-slate-600"></div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>

            <div className="relative h-1 bg-gradient-to-r from-[#253894] via-[#63A900] to-[#253894]"></div>
        </footer>
    )
}
