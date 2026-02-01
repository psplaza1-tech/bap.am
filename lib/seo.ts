import type { Metadata } from 'next'

export const getBaseUrl = () => {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || ''
  if (envUrl.startsWith('http')) return envUrl.replace(/\/+$/, '')
  return 'https://studentbiz.am'
}

export const getLocalizedMetadata = (lang: 'en' | 'hy'): Pick<Metadata, 'title' | 'description'> => {
  if (lang === 'hy') {
    return {
      title: 'StudentBiz Էկոհամակարգ',
      description: 'Ազգային ուսանողական ձեռներեցության էկոհամակարգ՝ կրթություն, գործընկերություն և նորարարություն։'
    }
  }
  return {
    title: 'StudentBiz Ecosystem',
    description: 'A national student entrepreneurship ecosystem for education, partnerships, and innovation.'
  }
}
