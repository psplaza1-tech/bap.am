/*
  Warnings:

  - A unique constraint covering the columns `[status]` on the table `about_page` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `about_page` ADD COLUMN `published_at` DATETIME(3) NULL,
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'published';

-- CreateIndex
CREATE UNIQUE INDEX `about_page_status_key` ON `about_page`(`status`);
