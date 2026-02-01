-- AlterTable
ALTER TABLE `site_config` ADD COLUMN `logo_url` VARCHAR(191) NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE `contact_page` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `status` VARCHAR(191) NOT NULL DEFAULT 'published',
    `hero_title_en` VARCHAR(191) NOT NULL DEFAULT 'Contact StudentBiz',
    `hero_subtitle_en` VARCHAR(191) NOT NULL DEFAULT 'Student Business Incubator',
    `hero_desc_en` TEXT NOT NULL DEFAULT '<p>Reach our team for partnerships, student programs, and ecosystem support.</p>',
    `hero_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Կապ StudentBiz-ի հետ',
    `hero_subtitle_hy` VARCHAR(191) NOT NULL DEFAULT 'Ուսանողական բիզնես ինկուբատոր',
    `hero_desc_hy` TEXT NOT NULL DEFAULT '<p>Կապ հաստատեք մեր թիմի հետ՝ գործընկերության, ծրագրերի և էկոհամակարգային աջակցության համար։</p>',
    `contact_title_en` VARCHAR(191) NOT NULL DEFAULT 'Contact Information',
    `contact_desc_en` TEXT NOT NULL DEFAULT '<p>We respond to inquiries within 1-2 business days.</p>',
    `contact_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Կոնտակտային տվյալներ',
    `contact_desc_hy` TEXT NOT NULL DEFAULT '<p>Մենք պատասխան տալիս ենք 1-2 աշխատանքային օրվա ընթացքում։</p>',
    `address_en` TEXT NOT NULL DEFAULT '<p>12 Marshal Baghramyan Ave, Yerevan, Armenia</p>',
    `address_hy` TEXT NOT NULL DEFAULT '<p>Բաղրամյան պողոտա 12, Երևան, Հայաստան</p>',
    `hours_title_en` VARCHAR(191) NOT NULL DEFAULT 'Office Hours',
    `hours_desc_en` TEXT NOT NULL DEFAULT '<p>Mon–Fri, 09:00–18:00</p>',
    `hours_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Աշխատանքային ժամեր',
    `hours_desc_hy` TEXT NOT NULL DEFAULT '<p>Երկ–Ուրբ, 09:00–18:00</p>',
    `phone_primary` VARCHAR(191) NOT NULL DEFAULT '+374 10 000 000',
    `phone_secondary` VARCHAR(191) NOT NULL DEFAULT '',
    `email_primary` VARCHAR(191) NOT NULL DEFAULT 'info@studentbiz.am',
    `email_secondary` VARCHAR(191) NOT NULL DEFAULT '',
    `map_embed_url` TEXT NOT NULL DEFAULT '',
    `cta_title_en` VARCHAR(191) NOT NULL DEFAULT 'Start a partnership',
    `cta_body_en` TEXT NOT NULL DEFAULT '<p>Tell us about your goals and we will connect you with the right team.</p>',
    `cta_button_en` VARCHAR(191) NOT NULL DEFAULT 'Apply Now',
    `cta_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Սկսել համագործակցություն',
    `cta_body_hy` TEXT NOT NULL DEFAULT '<p>Պատմեք ձեր նպատակների մասին, և մենք կապ կհաստատենք ճիշտ թիմի հետ։</p>',
    `cta_button_hy` VARCHAR(191) NOT NULL DEFAULT 'Դիմել հիմա',
    `published_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `contact_page_status_key`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
