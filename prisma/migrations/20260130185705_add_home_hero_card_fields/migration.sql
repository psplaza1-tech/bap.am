-- AlterTable
ALTER TABLE `home_settings` ADD COLUMN `hero_card_logo_url` VARCHAR(191) NOT NULL DEFAULT '',
    ADD COLUMN `hero_card_subtitle_en` VARCHAR(191) NOT NULL DEFAULT 'Your Success Platform',
    ADD COLUMN `hero_card_subtitle_hy` VARCHAR(191) NOT NULL DEFAULT 'Քո հաջողության հարթակը',
    ADD COLUMN `hero_card_title_en` VARCHAR(191) NOT NULL DEFAULT 'StudentBiz',
    ADD COLUMN `hero_card_title_hy` VARCHAR(191) NOT NULL DEFAULT 'StudentBiz';
