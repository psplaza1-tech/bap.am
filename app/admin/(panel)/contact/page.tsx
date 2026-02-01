import { prisma } from '@/lib/db'
import { getAdminDictionary } from '@/lib/admin-dictionary'
import { normalizeRecordStrings } from '@/lib/text-normalize'
import ContactForm from './form'

export const revalidate = 0

const defaultContact = {
  id: 0,
  hero_title_en: 'Contact StudentBiz',
  hero_subtitle_en: 'Student Business Incubator',
  hero_desc_en: '<p>Reach our team for partnerships, student programs, and ecosystem support.</p>',
  hero_title_hy: 'Կապ StudentBiz-ի հետ',
  hero_subtitle_hy: 'Ուսանողական բիզնես ինկուբատոր',
  hero_desc_hy: '<p>Կապվեք մեր թիմի հետ՝ գործընկերությունների, ուսանողական ծրագրերի և էկոհամակարգային աջակցության համար։</p>',
  hero_cta_primary_label_en: 'Apply Now',
  hero_cta_primary_label_hy: 'Դիմել հիմա',
  hero_cta_primary_href: '/{lang}/apply',
  hero_cta_secondary_label_en: 'Newsroom',
  hero_cta_secondary_label_hy: 'Նորություններ',
  hero_cta_secondary_href: '/{lang}/news',
  contact_title_en: 'Contact Information',
  contact_desc_en: '<p>We respond to inquiries within 1-2 business days.</p>',
  contact_title_hy: 'Կապի տվյալներ',
  contact_desc_hy: '<p>Մենք պատասխանում ենք հարցումներին 1-2 աշխատանքային օրվա ընթացքում։</p>',
  label_phone_en: 'Phone',
  label_phone_hy: 'Հեռախոս',
  label_email_en: 'Email',
  label_email_hy: 'Էլ․ փոստ',
  label_address_en: 'Address',
  label_address_hy: 'Հասցե',
  label_hours_en: 'Office Hours',
  label_hours_hy: 'Աշխատանքային ժամեր',
  label_map_en: 'Find us',
  label_map_hy: 'Գտնել մեզ',
  address_en: '<p>12 Marshal Baghramyan Ave, Yerevan, Armenia</p>',
  address_hy: '<p>Մարշալ Բաղրամյան պող. 12, Երևան, Հայաստան</p>',
  hours_title_en: 'Office Hours',
  hours_desc_en: '<p>Mon–Fri, 09:00–18:00</p>',
  hours_title_hy: 'Աշխատանքային ժամեր',
  hours_desc_hy: '<p>Երկ–Ուրբ, 09:00–18:00</p>',
  phone_primary: '+374 10 000 000',
  phone_secondary: '+374 60 000 000',
  email_primary: 'info@studentbiz.am',
  email_secondary: 'partnerships@studentbiz.am',
  map_embed_url: '',
  map_link_url: '',
  map_link_label_en: 'Open map',
  map_link_label_hy: 'Բացել քարտեզը',
  map_placeholder_en: 'Map placeholder',
  map_placeholder_hy: 'Քարտեզը հասանելի չէ',
  cta_title_en: 'Start a partnership',
  cta_body_en: '<p>Tell us about your goals and we will connect you with the right team.</p>',
  cta_button_en: 'Apply Now',
  cta_button_href: '/{lang}/apply',
  cta_kicker_en: 'StudentBiz',
  cta_title_hy: 'Սկսել համագործակցություն',
  cta_body_hy: '<p>Պատմեք ձեր նպատակների մասին, և մենք կապ կհաստատենք ճիշտ թիմի հետ։</p>',
  cta_button_hy: 'Դիմել հիմա',
  cta_kicker_hy: 'StudentBiz'
}

export default async function ContactAdminPage() {
  const { dict } = await getAdminDictionary()

  const normalizedDefault = normalizeRecordStrings(defaultContact)
  let contact = normalizedDefault
  let publishedAt: string | null = null
  try {
    const draft = await prisma.contactPage.findFirst({ where: { status: 'draft' } })
    const published = await prisma.contactPage.findFirst({ where: { status: 'published' } })
    if (draft) {
      contact = { ...normalizedDefault, ...normalizeRecordStrings(draft as Record<string, unknown>) }
    } else if (published) {
      contact = { ...normalizedDefault, ...normalizeRecordStrings(published as Record<string, unknown>) }
    }
    if (published?.published_at) {
      publishedAt = new Date(published.published_at).toLocaleDateString('en-GB')
    }
  } catch {
    contact = normalizedDefault
  }

  const cleanContact = Object.fromEntries(
    Object.entries(contact as Record<string, unknown>).filter(
      ([key]) => !['id', 'status', 'published_at', 'updated_at'].includes(key)
    )
  )
  const normalizedClean = normalizeRecordStrings(cleanContact as Record<string, unknown>)

  return (
    <div className="space-y-6">
      <ContactForm initialData={JSON.parse(JSON.stringify(normalizedClean))} dict={dict} publishedAt={publishedAt} />
    </div>
  )
}
