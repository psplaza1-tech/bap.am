import { prisma } from '@/lib/db'
import SettingsForm from '../form'
import { getAdminDictionary } from '@/lib/admin-dictionary'

export const revalidate = 0

export default async function SettingsHomePage() {
  const { dict } = await getAdminDictionary()
  const [settings, siteConfig] = await Promise.all([
    prisma.homeSettings.findFirst(),
    prisma.siteConfig.findFirst()
  ])
  const safeSettings = settings || {
     id: 0,
     hero_title_en: 'Build Your',
     hero_subtitle_en: 'Future Business',
     hero_desc_en: 'Join Armenia\'s largest student business community.',
     hero_badge_en: 'StudentBiz Ecosystem',
     hero_cta_primary_label_en: 'Apply Now',
     hero_cta_primary_href: '/{lang}/apply',
     hero_cta_secondary_label_en: 'Explore Events',
     hero_cta_secondary_href: '/{lang}#calendar',
     hero_card_title_en: 'StudentBiz',
     hero_card_subtitle_en: 'Your Success Platform',
     hero_card_title_hy: 'StudentBiz',
     hero_card_subtitle_hy: 'Քո հաջողության հարթակը',
     hero_card_logo_url: '',
     hero_title_hy: 'Ստեղծիր քո',
     hero_subtitle_hy: 'Ապագա Բիզնեսը',
     hero_desc_hy: 'Միացեք Հայաստանի ամենամեծ ուսանողական բիզնես համայնքին։ Ստացեք ֆինանսավորում, մենթորների աջակցություն և զարգացրեք ձեր ստարտափը։',
     hero_badge_hy: 'StudentBiz Էկոհամակարգ',
     hero_cta_primary_label_hy: 'Դիմել հիմա',
     hero_cta_secondary_label_hy: 'Դիտել միջոցառումները',
     stat_1_value: '50+',
     stat_1_label_en: 'Colleges',
     stat_1_label_hy: 'Քոլեջներ',
     stat_2_value: '1000+',
     stat_2_label_en: 'Startups',
     stat_2_label_hy: 'Սթարթափներ',
     stat_3_value: '200+',
     stat_3_label_en: 'Opportunities',
     stat_3_label_hy: 'Հնարավորություններ',
     slider_images: []
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">{dict.admin.settings.title}</h1>
      <div className="bg-white rounded-2xl shadow-sm p-8">
        <SettingsForm
          initialData={JSON.parse(JSON.stringify(safeSettings))}
          dict={dict}
          siteConfig={JSON.parse(JSON.stringify(siteConfig))}
        />
      </div>
    </div>
  )
}
