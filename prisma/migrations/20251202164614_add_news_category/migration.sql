-- CreateTable
CREATE TABLE `admins` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(191) NOT NULL,
    `password_hash` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `admins_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `events` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `event_date` DATE NOT NULL,
    `type` VARCHAR(191) NOT NULL DEFAULT 'event',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `news` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title_en` VARCHAR(191) NOT NULL DEFAULT '',
    `content_en` TEXT NOT NULL DEFAULT '',
    `title_hy` VARCHAR(191) NOT NULL DEFAULT '',
    `content_hy` TEXT NOT NULL DEFAULT '',
    `image_url` JSON NOT NULL,
    `publish_date` DATE NOT NULL,
    `category` VARCHAR(191) NOT NULL DEFAULT 'general',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `gallery` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `type` VARCHAR(191) NOT NULL,
    `media_url` JSON NOT NULL,
    `caption` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `applications` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `full_name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `college` VARCHAR(191) NOT NULL,
    `idea` TEXT NOT NULL,
    `full_data` JSON NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `home_settings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `hero_title_en` VARCHAR(191) NOT NULL DEFAULT 'Build Your',
    `hero_subtitle_en` VARCHAR(191) NOT NULL DEFAULT 'Future Business',
    `hero_desc_en` TEXT NOT NULL DEFAULT 'Join the ecosystem...',
    `hero_title_hy` VARCHAR(191) NOT NULL DEFAULT 'Ստեղծիր քո',
    `hero_subtitle_hy` VARCHAR(191) NOT NULL DEFAULT 'Ապագա Բիզնեսը',
    `hero_desc_hy` TEXT NOT NULL DEFAULT 'Միացեք էկոհամակարգին...',
    `stat_1_value` VARCHAR(191) NOT NULL DEFAULT '50+',
    `stat_1_label_en` VARCHAR(191) NOT NULL DEFAULT 'Colleges',
    `stat_1_label_hy` VARCHAR(191) NOT NULL DEFAULT 'Կոլեջներ',
    `stat_2_value` VARCHAR(191) NOT NULL DEFAULT '120+',
    `stat_2_label_en` VARCHAR(191) NOT NULL DEFAULT 'Startups',
    `stat_2_label_hy` VARCHAR(191) NOT NULL DEFAULT 'Ստարտափներ',
    `stat_3_value` VARCHAR(191) NOT NULL DEFAULT '∞',
    `stat_3_label_en` VARCHAR(191) NOT NULL DEFAULT 'Opportunities',
    `stat_3_label_hy` VARCHAR(191) NOT NULL DEFAULT 'Հնարավորություն',
    `slider_images` JSON NOT NULL,
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
