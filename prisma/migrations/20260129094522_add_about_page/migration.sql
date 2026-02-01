-- CreateTable
CREATE TABLE `about_page` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `hero_title_en` VARCHAR(191) NOT NULL DEFAULT 'About StudentBiz',
    `hero_subtitle_en` VARCHAR(191) NOT NULL DEFAULT 'Student Business Incubator',
    `hero_desc_en` TEXT NOT NULL DEFAULT 'A national platform for student entrepreneurship, partnerships, and innovation.',
    `hero_title_hy` VARCHAR(191) NOT NULL DEFAULT 'StudentBiz Մեր Մասին',
    `hero_subtitle_hy` VARCHAR(191) NOT NULL DEFAULT 'Ուսանողական Բիզնես Ինկուբատոր',
    `hero_desc_hy` TEXT NOT NULL DEFAULT 'Ուսանողական ձեռներեցության, գործընկերության և նորարարության ազգային հարթակ։',
    `story_title_en` VARCHAR(191) NOT NULL DEFAULT 'Our Story',
    `story_body_en` TEXT NOT NULL DEFAULT 'StudentBiz unites students, mentors, and institutions to build real businesses and real impact.',
    `story_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Մեր Պատմությունը',
    `story_body_hy` TEXT NOT NULL DEFAULT 'StudentBiz-ը միավորում է ուսանողներին, մենթորներին և հաստատություններին՝ ստեղծելու իրական բիզնես և իրական ազդեցություն։',
    `mission_title_en` VARCHAR(191) NOT NULL DEFAULT 'Mission',
    `mission_body_en` TEXT NOT NULL DEFAULT 'Enable students to launch sustainable ventures through practical education and ecosystem support.',
    `mission_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Առաքելություն',
    `mission_body_hy` TEXT NOT NULL DEFAULT 'Ուսանողներին օգնել ստեղծել կայուն բիզնեսներ՝ գործնական կրթության և համայնքային աջակցության միջոցով։',
    `vision_title_en` VARCHAR(191) NOT NULL DEFAULT 'Vision',
    `vision_body_en` TEXT NOT NULL DEFAULT 'A connected ecosystem where student innovation accelerates national growth.',
    `vision_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Տեսլական',
    `vision_body_hy` TEXT NOT NULL DEFAULT 'Միավորված էկոհամակարգ, որտեղ ուսանողական նորարարությունը արագացնում է ազգային զարգացումը։',
    `values_title_en` VARCHAR(191) NOT NULL DEFAULT 'Core Values',
    `values_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Հիմնական Արժեքներ',
    `value_1_title_en` VARCHAR(191) NOT NULL DEFAULT 'Integrity',
    `value_1_body_en` TEXT NOT NULL DEFAULT 'Transparent processes and responsible leadership.',
    `value_1_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Ամբողջականություն',
    `value_1_body_hy` TEXT NOT NULL DEFAULT 'Թափանցիկ գործընթացներ և պատասխանատու առաջնորդություն։',
    `value_2_title_en` VARCHAR(191) NOT NULL DEFAULT 'Execution',
    `value_2_body_en` TEXT NOT NULL DEFAULT 'Turning ideas into measurable results.',
    `value_2_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Կատարում',
    `value_2_body_hy` TEXT NOT NULL DEFAULT 'Գաղափարները վերածել չափելի արդյունքների։',
    `value_3_title_en` VARCHAR(191) NOT NULL DEFAULT 'Collaboration',
    `value_3_body_en` TEXT NOT NULL DEFAULT 'Partnerships that multiply impact.',
    `value_3_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Գործընկերություն',
    `value_3_body_hy` TEXT NOT NULL DEFAULT 'Գործընկերություններ, որոնք բազմապատկում են ազդեցությունը։',
    `stat_1_value` VARCHAR(191) NOT NULL DEFAULT '50+',
    `stat_1_label_en` VARCHAR(191) NOT NULL DEFAULT 'Colleges',
    `stat_1_label_hy` VARCHAR(191) NOT NULL DEFAULT 'Քոլեջներ',
    `stat_2_value` VARCHAR(191) NOT NULL DEFAULT '120+',
    `stat_2_label_en` VARCHAR(191) NOT NULL DEFAULT 'Startups',
    `stat_2_label_hy` VARCHAR(191) NOT NULL DEFAULT 'Ստարտափներ',
    `stat_3_value` VARCHAR(191) NOT NULL DEFAULT '300+',
    `stat_3_label_en` VARCHAR(191) NOT NULL DEFAULT 'Mentors',
    `stat_3_label_hy` VARCHAR(191) NOT NULL DEFAULT 'Մենթորներ',
    `cta_title_en` VARCHAR(191) NOT NULL DEFAULT 'Partner with StudentBiz',
    `cta_body_en` TEXT NOT NULL DEFAULT 'Join the ecosystem and shape the next generation of entrepreneurs.',
    `cta_button_en` VARCHAR(191) NOT NULL DEFAULT 'Contact Us',
    `cta_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Դարձեք StudentBiz գործընկեր',
    `cta_body_hy` TEXT NOT NULL DEFAULT 'Միացեք էկոհամակարգին և ձևավորեք նոր սերնդի ձեռներեցներին։',
    `cta_button_hy` VARCHAR(191) NOT NULL DEFAULT 'Կապ մեզ հետ',
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `action` VARCHAR(191) NOT NULL,
    `entity` VARCHAR(191) NOT NULL,
    `entity_id` INTEGER NULL,
    `admin_id` INTEGER NOT NULL,
    `admin_name` VARCHAR(191) NOT NULL,
    `details` TEXT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `site_config` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `site_name` VARCHAR(191) NOT NULL DEFAULT 'StudentBiz',
    `contact_email` VARCHAR(191) NOT NULL DEFAULT 'info@studentbiz.am',
    `social_links` JSON NOT NULL,
    `analytics_id` VARCHAR(191) NOT NULL DEFAULT '',
    `is_maintenance` BOOLEAN NOT NULL DEFAULT false,
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
