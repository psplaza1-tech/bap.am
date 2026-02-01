-- AlterTable
ALTER TABLE `admins` ADD COLUMN `avatar_url` VARCHAR(191) NOT NULL DEFAULT '',
    ADD COLUMN `permissions` JSON NULL,
    ADD COLUMN `role` VARCHAR(191) NOT NULL DEFAULT 'super_admin';
