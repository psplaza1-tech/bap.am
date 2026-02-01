import 'server-only'
import type { Locale } from '@/i18n-config'
import { i18n } from '@/i18n-config'
import type { Dictionary } from '@/lib/types'

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import('@/dictionaries/en.json').then((module) => module.default),
  hy: () => import('@/dictionaries/hy.json').then((module) => module.default),
}

export const getDictionary = async (locale: Locale | string): Promise<Dictionary> => {
  // Если пришел неизвестный язык (например "404" или "admin"), отдаем язык по умолчанию (hy)
  const locales = i18n.locales as readonly string[]
  if (!locales.includes(locale)) {
    console.warn(`⚠️ Unknown locale requested: "${locale}". Fallback to default.`)
    return dictionaries[i18n.defaultLocale]()
  }
  
  return dictionaries[locale as Locale]()
}