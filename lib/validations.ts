import { z } from 'zod'

export const applicationSchema = z.object({
    mentor_name: z.string().min(2, 'Name is too short').max(100),
    mentor_email: z.string().email('Invalid email address'),
    school_name: z.string().min(2, 'School/College name is too short'),
    idea_desc: z.string().min(10, 'Description should be at least 10 characters').max(2000),
    // Dynamic team members can be passed as a JSON string and parsed, 
    // or we can structure the schema to expect them if we refactor how they are sent.
    team_members: z.string().optional()
})

export type ApplicationInput = z.infer<typeof applicationSchema>

export const eventSchema = z.object({
    title: z.string().min(1),
    event_date: z.coerce.date(),
    type: z.enum(['event', 'deadline', 'meeting']).default('event')
})

export type EventInput = z.infer<typeof eventSchema>

export const gallerySchema = z.object({
    caption: z.string().min(1),
    type: z.string().optional()
})

export type GalleryInput = z.infer<typeof gallerySchema>

export const newsSchema = z.object({
    title_en: z.string().min(1),
    content_en: z.string().min(1),
    title_hy: z.string().min(1),
    content_hy: z.string().min(1),
    image_url: z.union([z.string().url(), z.any()]), // Can be a URL or a JSON object of URLs
    publish_date: z.coerce.date(),
    category: z.string().default('general')
})

export type NewsInput = z.infer<typeof newsSchema>

export const homeSettingsSchema = z.object({
    hero_title_en: z.string().min(1),
    hero_subtitle_en: z.string().min(1),
    hero_desc_en: z.string().min(1),
    hero_badge_en: z.string().min(1),
    hero_cta_primary_label_en: z.string().min(1),
    hero_cta_primary_href: z.string().min(1),
    hero_cta_secondary_label_en: z.string().min(1),
    hero_cta_secondary_href: z.string().min(1),
    hero_card_title_en: z.string().min(1),
    hero_card_subtitle_en: z.string().min(1),
    hero_card_title_hy: z.string().min(1),
    hero_card_subtitle_hy: z.string().min(1),
    hero_card_logo_url: z.string().optional().or(z.literal('')).default(''),
    hero_title_hy: z.string().min(1),
    hero_subtitle_hy: z.string().min(1),
    hero_desc_hy: z.string().min(1),
    hero_badge_hy: z.string().min(1),
    hero_cta_primary_label_hy: z.string().min(1),
    hero_cta_secondary_label_hy: z.string().min(1),
    stat_1_value: z.string(),
    stat_1_label_en: z.string(),
    stat_1_label_hy: z.string(),
    stat_2_value: z.string(),
    stat_2_label_en: z.string(),
    stat_2_label_hy: z.string(),
    stat_3_value: z.string(),
    stat_3_label_en: z.string(),
    stat_3_label_hy: z.string(),
    slider_images: z.any()
})

export type HomeSettingsInput = z.infer<typeof homeSettingsSchema>

export const aboutPageSchema = z.object({
    hero_title_en: z.string().min(1),
    hero_subtitle_en: z.string().min(1),
    hero_desc_en: z.string().min(1),
    hero_badge_en: z.string().min(1),
    hero_cta_primary_label_en: z.string().min(1),
    hero_cta_primary_href: z.string().min(1),
    hero_cta_secondary_label_en: z.string().min(1),
    hero_cta_secondary_href: z.string().min(1),
    hero_title_hy: z.string().min(1),
    hero_subtitle_hy: z.string().min(1),
    hero_desc_hy: z.string().min(1),
    hero_badge_hy: z.string().min(1),
    hero_cta_primary_label_hy: z.string().min(1),
    hero_cta_secondary_label_hy: z.string().min(1),
    story_title_en: z.string().min(1),
    story_body_en: z.string().min(1),
    story_title_hy: z.string().min(1),
    story_body_hy: z.string().min(1),
    mission_title_en: z.string().min(1),
    mission_body_en: z.string().min(1),
    mission_title_hy: z.string().min(1),
    mission_body_hy: z.string().min(1),
    vision_title_en: z.string().min(1),
    vision_body_en: z.string().min(1),
    vision_title_hy: z.string().min(1),
    vision_body_hy: z.string().min(1),
    values_title_en: z.string().min(1),
    values_title_hy: z.string().min(1),
    value_1_title_en: z.string().min(1),
    value_1_body_en: z.string().min(1),
    value_1_title_hy: z.string().min(1),
    value_1_body_hy: z.string().min(1),
    value_2_title_en: z.string().min(1),
    value_2_body_en: z.string().min(1),
    value_2_title_hy: z.string().min(1),
    value_2_body_hy: z.string().min(1),
    value_3_title_en: z.string().min(1),
    value_3_body_en: z.string().min(1),
    value_3_title_hy: z.string().min(1),
    value_3_body_hy: z.string().min(1),
    stat_1_value: z.string(),
    stat_1_label_en: z.string(),
    stat_1_label_hy: z.string(),
    stat_2_value: z.string(),
    stat_2_label_en: z.string(),
    stat_2_label_hy: z.string(),
    stat_3_value: z.string(),
    stat_3_label_en: z.string(),
    stat_3_label_hy: z.string(),
    cta_title_en: z.string().min(1),
    cta_body_en: z.string().min(1),
    cta_button_en: z.string().min(1),
    cta_title_hy: z.string().min(1),
    cta_body_hy: z.string().min(1),
    cta_button_hy: z.string().min(1)
})

export type AboutPageInput = z.infer<typeof aboutPageSchema>

export const contactPageSchema = z.object({
    hero_title_en: z.string().min(1),
    hero_subtitle_en: z.string().min(1),
    hero_desc_en: z.string().min(1),
    hero_title_hy: z.string().min(1),
    hero_subtitle_hy: z.string().min(1),
    hero_desc_hy: z.string().min(1),
    hero_cta_primary_label_en: z.string().min(1),
    hero_cta_primary_label_hy: z.string().min(1),
    hero_cta_primary_href: z.string().min(1),
    hero_cta_secondary_label_en: z.string().optional().or(z.literal('')).default(''),
    hero_cta_secondary_label_hy: z.string().optional().or(z.literal('')).default(''),
    hero_cta_secondary_href: z.string().optional().or(z.literal('')).default(''),
    contact_title_en: z.string().min(1),
    contact_desc_en: z.string().min(1),
    contact_title_hy: z.string().min(1),
    contact_desc_hy: z.string().min(1),
    label_phone_en: z.string().min(1),
    label_phone_hy: z.string().min(1),
    label_email_en: z.string().min(1),
    label_email_hy: z.string().min(1),
    label_address_en: z.string().min(1),
    label_address_hy: z.string().min(1),
    label_hours_en: z.string().min(1),
    label_hours_hy: z.string().min(1),
    label_map_en: z.string().min(1),
    label_map_hy: z.string().min(1),
    address_en: z.string().min(1),
    address_hy: z.string().min(1),
    hours_title_en: z.string().min(1),
    hours_desc_en: z.string().min(1),
    hours_title_hy: z.string().min(1),
    hours_desc_hy: z.string().min(1),
    phone_primary: z.string().min(1),
    phone_secondary: z.string().optional().or(z.literal('')).default(''),
    email_primary: z.string().email(),
    email_secondary: z.string().optional().or(z.literal('')).default(''),
    map_embed_url: z.string().optional().or(z.literal('')).default(''),
    map_link_url: z.string().optional().or(z.literal('')).default(''),
    map_link_label_en: z.string().optional().or(z.literal('')).default(''),
    map_link_label_hy: z.string().optional().or(z.literal('')).default(''),
    map_placeholder_en: z.string().optional().or(z.literal('')).default(''),
    map_placeholder_hy: z.string().optional().or(z.literal('')).default(''),
    cta_title_en: z.string().min(1),
    cta_body_en: z.string().min(1),
    cta_button_en: z.string().min(1),
    cta_button_href: z.string().min(1),
    cta_kicker_en: z.string().min(1),
    cta_title_hy: z.string().min(1),
    cta_body_hy: z.string().min(1),
    cta_button_hy: z.string().min(1),
    cta_kicker_hy: z.string().min(1)
})

export type ContactPageInput = z.infer<typeof contactPageSchema>

export const adminSchema = z.object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
})

export type AdminInput = z.infer<typeof adminSchema>

export const siteConfigSchema = z.object({
    site_name: z.string().min(1),
    logo_url: z.string().optional().or(z.literal('')),
    logo_urls: z.array(z.string()).max(3).optional(),
    navbar_config: z
        .object({
            cta: z.object({
                label_en: z.string().min(1),
                label_hy: z.string().min(1),
                href: z.string().min(1)
            }),
            links: z.array(
                z.object({
                    id: z.string().min(1),
                    href: z.string().min(1),
                    label_en: z.string().min(1),
                    label_hy: z.string().min(1),
                    enabled: z.boolean()
                })
            )
        })
        .optional(),
    footer_config: z
        .object({
            intro_en: z.string().min(1),
            intro_hy: z.string().min(1),
            columns: z.array(
                z.object({
                    id: z.string().min(1),
                    title_en: z.string().min(1),
                    title_hy: z.string().min(1),
                    links: z.array(
                        z.object({
                            id: z.string().min(1),
                            href: z.string().optional().or(z.literal('')).default(''),
                            label_en: z.string().min(1),
                            label_hy: z.string().min(1),
                            enabled: z.boolean()
                        })
                    )
                })
            ),
            contacts: z
                .array(
                    z.object({
                        id: z.string().min(1),
                        label_en: z.string().min(1),
                        label_hy: z.string().min(1),
                        value_en: z.string().optional().or(z.literal('')).default(''),
                        value_hy: z.string().optional().or(z.literal('')).default(''),
                        href: z.string().optional().or(z.literal('')).default(''),
                        enabled: z.boolean()
                    })
                )
                .optional(),
            legal: z
                .object({
                    copyright_en: z.string().optional().or(z.literal('')).default(''),
                    copyright_hy: z.string().optional().or(z.literal('')).default(''),
                    links: z.array(
                        z.object({
                            id: z.string().min(1),
                            href: z.string().optional().or(z.literal('')).default(''),
                            label_en: z.string().min(1),
                            label_hy: z.string().min(1),
                            enabled: z.boolean()
                        })
                    )
                })
                .optional()
        })
        .optional(),
    contact_email: z.string().email(),
    social_links: z.object({
        facebook: z.string().url().optional().or(z.literal('')),
        instagram: z.string().url().optional().or(z.literal('')),
        linkedin: z.string().url().optional().or(z.literal(''))
    }),
    analytics_id: z.string().optional(),
    is_maintenance: z.coerce.boolean()
})

export type SiteConfigInput = z.infer<typeof siteConfigSchema>

