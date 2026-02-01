export interface Event {
    id: number
    title: string
    event_date: string
    type: string
}

export interface News {
    id: number
    title_en: string
    title_hy: string
    image_url: string
    content_en: string
    content_hy: string
    publish_date: string
}

export interface Gallery {
    id: number
    type: string
    media_url: unknown
    caption: string
}

export interface HomeSettings {
    id?: number
    hero_title_en: string
    hero_subtitle_en: string
    hero_desc_en: string
    hero_badge_en: string
    hero_cta_primary_label_en: string
    hero_cta_primary_href: string
    hero_cta_secondary_label_en: string
    hero_cta_secondary_href: string
    hero_card_title_en: string
    hero_card_subtitle_en: string
    hero_card_title_hy: string
    hero_card_subtitle_hy: string
    hero_card_logo_url: string
    hero_title_hy: string
    hero_subtitle_hy: string
    hero_desc_hy: string
    hero_badge_hy: string
    hero_cta_primary_label_hy: string
    hero_cta_secondary_label_hy: string
    stat_1_value: string
    stat_1_label_en: string
    stat_1_label_hy: string
    stat_2_value: string
    stat_2_label_en: string
    stat_2_label_hy: string
    stat_3_value: string
    stat_3_label_en: string
    stat_3_label_hy: string
    slider_images: string | string[]
    updated_at?: string | Date
}
