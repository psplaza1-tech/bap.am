-- AlterTable
ALTER TABLE `home_settings` ADD COLUMN `hero_badge_hy` VARCHAR(191) NOT NULL DEFAULT 'StudentBiz Էկոհամակարգ',
    ADD COLUMN `hero_cta_primary_label_hy` VARCHAR(191) NOT NULL DEFAULT 'Դիմել հիմա',
    ADD COLUMN `hero_cta_secondary_label_hy` VARCHAR(191) NOT NULL DEFAULT 'Դիտել միջոցառումները';
