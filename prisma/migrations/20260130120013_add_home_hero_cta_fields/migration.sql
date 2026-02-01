-- AlterTable
ALTER TABLE `home_settings` ADD COLUMN `hero_badge_en` VARCHAR(191) NOT NULL DEFAULT 'StudentBiz Ecosystem',
    ADD COLUMN `hero_cta_primary_href` VARCHAR(191) NOT NULL DEFAULT '/{lang}/apply',
    ADD COLUMN `hero_cta_primary_label_en` VARCHAR(191) NOT NULL DEFAULT 'Apply Now',
    ADD COLUMN `hero_cta_secondary_href` VARCHAR(191) NOT NULL DEFAULT '/{lang}#calendar',
    ADD COLUMN `hero_cta_secondary_label_en` VARCHAR(191) NOT NULL DEFAULT 'Explore Events';
