"use client"
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ArrowRight, Zap, Globe } from 'lucide-react'
import { usePathname } from 'next/navigation'
import Logo from './Logo'
import type { Dictionary } from '@/lib/types'

type NavLinkConfig = {
  id: string
  href: string
  label_en: string
  label_hy: string
  enabled: boolean
}

type NavbarConfig = {
  cta: {
    label_en: string
    label_hy: string
    href: string
  }
  links: NavLinkConfig[]
}

export default function Navbar({
  dict,
  lang,
  logoUrls,
  navConfig,
  preview
}: {
  dict: Dictionary,
  lang: string,
  logoUrls?: string[] | null,
  navConfig?: NavbarConfig | null,
  preview?: boolean
}) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const isHy = lang === 'hy'

  // Логика смены языка: меняем префикс пути
  const redirectedPathName = (locale: string) => {
    if (!pathname) return '/'
    const segments = pathname.split('/')
    segments[1] = locale
    return segments.join('/')
  }

  useEffect(() => {
    if (preview) return
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [preview])

  // Navbar variants for animations
  const navLinkVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.3 }
    })
  }

  const defaultLinks = [
    { id: 'about', href: `/${lang}/about`, label_en: dict.nav.about, label_hy: dict.nav.about, enabled: true },
    { id: 'news', href: `/${lang}/news`, label_en: dict.nav.news, label_hy: dict.nav.news, enabled: true },
    { id: 'events', href: `/${lang}#calendar`, label_en: dict.nav.events, label_hy: dict.nav.events, enabled: true },
    { id: 'gallery', href: `/${lang}/gallery`, label_en: dict.nav.gallery, label_hy: dict.nav.gallery, enabled: true },
    { id: 'contact', href: `/${lang}/contact`, label_en: dict.nav.contact, label_hy: dict.nav.contact, enabled: true }
  ]

  const resolveHref = (href: string) => {
    if (href.includes('{lang}')) return href.replace('{lang}', lang)
    return href
  }

  const resolvedLinks = (navConfig?.links?.length ? navConfig.links : defaultLinks)
    .filter((link) => link.enabled)
    .map((link, index) => ({
      ...link,
      href: resolveHref(link.href),
      label: lang === 'hy' ? link.label_hy : link.label_en,
      index
    }))

  const ctaLabel = navConfig?.cta
    ? (lang === 'hy' ? navConfig.cta.label_hy : navConfig.cta.label_en)
    : dict.nav.apply
  const ctaHref = navConfig?.cta?.href ? resolveHref(navConfig.cta.href) : `/${lang}/apply`

  const isScrolled = preview ? true : scrolled
  const positionClass = preview ? 'relative' : 'fixed'

  return (
    <nav className={`${positionClass} w-full z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-white/85 backdrop-blur-3xl shadow-[0_8px_32px_rgba(37,56,148,0.12)] py-3 border-b border-slate-100/50' 
        : 'bg-gradient-to-b from-white/40 to-transparent py-6 border-b border-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        
        {/* Logo - Enhanced */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link href={`/${lang}`} className="flex items-center group shrink-0">
            <div className="flex items-center gap-3 sm:gap-4 flex-nowrap overflow-x-auto group-hover:scale-105 transition-transform duration-300">
              {(logoUrls && logoUrls.length > 0 ? logoUrls : [null]).map((src, idx) => (
                <div key={`${src ?? 'default'}-${idx}`} className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 flex-shrink-0">
                  <Logo className="w-full h-full object-contain" src={src || undefined} />
                </div>
              ))}
            </div>
          </Link>
        </motion.div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-10 lg:gap-14">
          {/* Navigation Links */}
          <div className={`flex flex-wrap items-center ${isHy ? 'gap-3 md:gap-4 lg:gap-6' : 'gap-4 md:gap-6 lg:gap-8'}`}>
            {resolvedLinks.map((link) => (
              <motion.div
                key={link.href}
                custom={link.index}
                variants={navLinkVariants}
                initial="hidden"
                animate="visible"
              >
                <Link 
                  href={link.href} 
                  className={`font-semibold text-slate-600 hover:text-[#253894] transition-colors relative group inline-block ${
                    isHy ? 'whitespace-normal text-[11px] sm:text-[12px] lg:text-sm tracking-tight leading-tight' : 'whitespace-nowrap text-sm'
                  }`}
                >
                  {link.label}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-[#253894] to-[#63A900] group-hover:w-full transition-all duration-300" />
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Divider */}
          <motion.div 
            className="h-6 w-px bg-gradient-to-b from-transparent via-slate-300 to-transparent"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          />

          {/* Language Switcher - Enhanced */}
          <motion.div 
            className="flex items-center gap-1 bg-slate-100/70 p-1 rounded-lg border border-slate-200/70 shadow-sm hover:shadow-md transition-shadow duration-300"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            {[
              { code: 'hy', label: 'ՀՀ' },
              { code: 'en', label: 'EN' }
            ].map((item) => (
              <Link 
                key={item.code}
                href={redirectedPathName(item.code)} 
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold tracking-wider transition-all duration-300 relative group ${
                  lang === item.code 
                    ? 'bg-white shadow-md text-[#253894]' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Globe size={12} className={`inline mr-1 ${lang === item.code ? 'text-[#253894]' : 'text-slate-400'}`} />
                {item.label}
              </Link>
            ))}
          </motion.div>

          {/* CTA Button - Power Enhanced */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Link 
              href={ctaHref} 
              className="group relative flex items-center gap-2 bg-gradient-to-r from-[#253894] via-[#3a4ba8] to-[#253894] text-white px-7 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider hover:shadow-[0_20px_40px_rgba(37,56,148,0.3)] transition-all duration-300 shadow-lg hover:-translate-y-1 active:scale-95 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 group-hover:animate-shimmer" />
              <Zap size={14} className="group-hover:animate-pulse-glow" />
              <span className="relative z-10">{ctaLabel}</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </motion.div>
        </div>

        {/* Mobile Menu Button */}
        <motion.button 
          onClick={() => setMobileOpen(!mobileOpen)} 
          className="md:hidden p-2.5 rounded-lg bg-gradient-to-br from-slate-100 to-slate-50 text-[#253894] hover:bg-slate-200 transition-all duration-300 shadow-md hover:shadow-lg"
          aria-label="Toggle menu"
          whileTap={{ scale: 0.95 }}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </motion.button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="md:hidden bg-gradient-to-b from-white/95 to-slate-50/95 backdrop-blur-3xl border-t border-slate-100 absolute w-full top-full mt-0 shadow-2xl max-h-[calc(100svh-80px)] overflow-y-auto"
          >
            <div className="max-w-7xl mx-auto px-4 py-8 space-y-5">
              {/* Mobile Links */}
              {resolvedLinks.map((link, idx) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Link 
                    href={link.href} 
                    className="block px-4 py-3.5 text-slate-900 font-semibold hover:bg-[#253894]/10 rounded-lg transition-all duration-300 relative group whitespace-normal break-words"
                    onClick={() => setMobileOpen(false)}
                  >
                    <span className="group-hover:translate-x-2 inline-block transition-transform duration-300">{link.label}</span>
                  </Link>
                </motion.div>
              ))}

              {/* Divider */}
              <motion.div 
                className="h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent my-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              />

              {/* Mobile Language Switcher */}
              <motion.div 
                className="flex gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Link 
                  href={redirectedPathName('hy')} 
                  className={`flex-1 px-4 py-3 rounded-lg font-bold text-center transition-all duration-300 relative group overflow-hidden ${
                    lang === 'hy' 
                      ? 'bg-gradient-to-br from-[#253894] to-[#1d2d7a] text-white shadow-lg' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="relative z-10">ՀՀ</span>
                </Link>
                <Link 
                  href={redirectedPathName('en')} 
                  className={`flex-1 px-4 py-3 rounded-lg font-bold text-center transition-all duration-300 relative group overflow-hidden ${
                    lang === 'en' 
                      ? 'bg-gradient-to-br from-[#253894] to-[#1d2d7a] text-white shadow-lg' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="relative z-10">EN</span>
                </Link>
              </motion.div>

              {/* Mobile CTA */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Link 
                  href={ctaHref} 
                  className="block w-full bg-gradient-to-r from-[#253894] via-[#3a4ba8] to-[#253894] text-white py-4 rounded-xl font-bold text-center uppercase tracking-wider hover:shadow-[0_20px_40px_rgba(37,56,148,0.3)] transition-all duration-300 shadow-lg hover:-translate-y-1 active:scale-95 relative group overflow-hidden"
                  onClick={() => setMobileOpen(false)}
                >
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <Zap size={16} className="group-hover:animate-pulse-glow" />
                    {ctaLabel}
                  </span>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
