-- CreateTable
CREATE TABLE `User` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `role` ENUM('superadmin', 'manager', 'employee', 'telecaller') NOT NULL DEFAULT 'employee',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `createdById` INTEGER NULL,
    `superAdminId` INTEGER NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    INDEX `User_email_idx`(`email`),
    INDEX `User_role_idx`(`role`),
    INDEX `User_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ActivityLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `action` ENUM('user_created', 'user_updated', 'user_deleted', 'client_created', 'client_updated', 'client_deleted', 'client_assigned', 'client_unassigned', 'login', 'logout') NOT NULL,
    `description` VARCHAR(191) NULL,
    `entityType` VARCHAR(191) NULL,
    `entityId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ActivityLog_userId_idx`(`userId`),
    INDEX `ActivityLog_action_idx`(`action`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Client` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `clientType` ENUM('mautic', 'dropcowboy', 'general') NOT NULL DEFAULT 'general',
    `email` VARCHAR(255) NULL,
    `phone` VARCHAR(50) NULL,
    `company` VARCHAR(255) NULL,
    `address` TEXT NULL,
    `website` VARCHAR(500) NULL,
    `description` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `createdById` INTEGER NOT NULL,

    INDEX `Client_name_idx`(`name`),
    INDEX `Client_clientType_idx`(`clientType`),
    INDEX `Client_createdById_idx`(`createdById`),
    INDEX `Client_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ClientAssignment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `clientId` INTEGER NOT NULL,
    `userId` INTEGER NOT NULL,
    `assignedById` INTEGER NOT NULL,

    INDEX `ClientAssignment_clientId_idx`(`clientId`),
    INDEX `ClientAssignment_userId_idx`(`userId`),
    INDEX `ClientAssignment_assignedById_idx`(`assignedById`),
    UNIQUE INDEX `ClientAssignment_clientId_userId_key`(`clientId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Campaign` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('email', 'voicemail', 'call') NOT NULL,
    `status` ENUM('active', 'paused', 'completed', 'failed') NOT NULL DEFAULT 'active',
    `description` VARCHAR(191) NULL,
    `startDate` DATETIME(3) NULL,
    `endDate` DATETIME(3) NULL,
    `totalSent` INTEGER NOT NULL DEFAULT 0,
    `totalRead` INTEGER NOT NULL DEFAULT 0,
    `totalFailed` INTEGER NOT NULL DEFAULT 0,
    `metadata` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `clientId` INTEGER NOT NULL,
    `createdById` INTEGER NOT NULL,

    INDEX `Campaign_clientId_idx`(`clientId`),
    INDEX `Campaign_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DropCowboyCampaign` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `clientId` INTEGER NULL,
    `campaignName` VARCHAR(255) NOT NULL,
    `campaignId` VARCHAR(100) NOT NULL,
    `isValid` BOOLEAN NOT NULL DEFAULT true,
    `recordCount` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `DropCowboyCampaign_campaignId_key`(`campaignId`),
    INDEX `DropCowboyCampaign_campaignName_idx`(`campaignName`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DropCowboyCampaignRecord` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `campaignId` VARCHAR(100) NOT NULL,
    `phoneNumber` VARCHAR(20) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'unknown',
    `cost` DECIMAL(14, 6) NOT NULL DEFAULT 0.0,
    `date` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `importedFileId` INTEGER NULL,

    UNIQUE INDEX `DropCowboyCampaignRecord_campaignId_phoneNumber_date_key`(`campaignId`, `phoneNumber`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ImportedFile` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `filename` VARCHAR(191) NOT NULL,
    `processed` BOOLEAN NOT NULL DEFAULT false,
    `importedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SyncLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `source` VARCHAR(191) NOT NULL DEFAULT 'dropcowboy',
    `syncType` ENUM('manual', 'scheduled') NOT NULL,
    `status` ENUM('success', 'failed', 'partial') NOT NULL,
    `filesDownloaded` INTEGER NOT NULL DEFAULT 0,
    `campaignsProcessed` INTEGER NOT NULL DEFAULT 0,
    `totalRecords` INTEGER NOT NULL DEFAULT 0,
    `errorCount` INTEGER NOT NULL DEFAULT 0,
    `errorMessage` VARCHAR(191) NULL,
    `syncStartedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `syncCompletedAt` DATETIME(3) NULL,
    `durationSeconds` INTEGER NULL,
    `triggeredBy` VARCHAR(191) NULL,

    INDEX `SyncLog_status_idx`(`status`),
    INDEX `SyncLog_syncStartedAt_idx`(`syncStartedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MauticClient` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `mauticUrl` VARCHAR(500) NOT NULL,
    `username` VARCHAR(255) NOT NULL,
    `password` TEXT NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `lastSyncAt` DATETIME(3) NULL,
    `syncVersion` INTEGER NOT NULL DEFAULT 1,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `clientId` INTEGER NULL,

    UNIQUE INDEX `MauticClient_clientId_key`(`clientId`),
    INDEX `MauticClient_isActive_idx`(`isActive`),
    INDEX `MauticClient_lastSyncAt_idx`(`lastSyncAt`),
    UNIQUE INDEX `MauticClient_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MauticContact` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mauticContactId` INTEGER NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `firstName` VARCHAR(255) NULL,
    `lastName` VARCHAR(255) NULL,
    `phone` VARCHAR(50) NULL,
    `points` INTEGER NOT NULL DEFAULT 0,
    `tags` JSON NULL,
    `customFields` JSON NULL,
    `lastActive` DATETIME(3) NULL,
    `importedAt` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `lastFetchedAt` DATETIME(3) NULL,
    `isSynced` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `clientId` INTEGER NOT NULL,

    INDEX `MauticContact_email_idx`(`email`),
    INDEX `MauticContact_clientId_idx`(`clientId`),
    UNIQUE INDEX `MauticContact_clientId_mauticContactId_key`(`clientId`, `mauticContactId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MauticEmail` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mauticEmailId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `subject` VARCHAR(191) NULL,
    `sentCount` INTEGER NOT NULL DEFAULT 0,
    `readCount` INTEGER NOT NULL DEFAULT 0,
    `clickedCount` INTEGER NOT NULL DEFAULT 0,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `importedAt` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `clientId` INTEGER NOT NULL,

    INDEX `MauticEmail_clientId_idx`(`clientId`),
    INDEX `MauticEmail_isPublished_idx`(`isPublished`),
    UNIQUE INDEX `MauticEmail_clientId_mauticEmailId_key`(`clientId`, `mauticEmailId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MauticSegment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mauticSegmentId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `importedAt` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `clientId` INTEGER NOT NULL,

    INDEX `MauticSegment_clientId_idx`(`clientId`),
    UNIQUE INDEX `MauticSegment_clientId_mauticSegmentId_key`(`clientId`, `mauticSegmentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MauticCampaign` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mauticCampaignId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `importedAt` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `clientId` INTEGER NOT NULL,

    INDEX `MauticCampaign_clientId_idx`(`clientId`),
    UNIQUE INDEX `MauticCampaign_clientId_mauticCampaignId_key`(`clientId`, `mauticCampaignId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MauticSyncLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mauticClientId` INTEGER NOT NULL,
    `status` ENUM('success', 'failed', 'partial') NOT NULL,
    `syncType` VARCHAR(191) NOT NULL DEFAULT 'scheduled',
    `totalFetched` INTEGER NOT NULL DEFAULT 0,
    `totalUpdated` INTEGER NOT NULL DEFAULT 0,
    `totalInserted` INTEGER NOT NULL DEFAULT 0,
    `errorCount` INTEGER NOT NULL DEFAULT 0,
    `errorMessage` VARCHAR(191) NULL,
    `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completedAt` DATETIME(3) NULL,
    `durationSeconds` INTEGER NULL,
    `triggeredBy` VARCHAR(191) NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `MauticSyncLog_status_idx`(`status`),
    INDEX `MauticSyncLog_mauticClientId_idx`(`mauticClientId`),
    INDEX `MauticSyncLog_startedAt_idx`(`startedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_ManagerEmployee` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_ManagerEmployee_AB_unique`(`A`, `B`),
    INDEX `_ManagerEmployee_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_superAdminId_fkey` FOREIGN KEY (`superAdminId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ActivityLog` ADD CONSTRAINT `ActivityLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Client` ADD CONSTRAINT `Client_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ClientAssignment` ADD CONSTRAINT `ClientAssignment_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `Client`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ClientAssignment` ADD CONSTRAINT `ClientAssignment_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ClientAssignment` ADD CONSTRAINT `ClientAssignment_assignedById_fkey` FOREIGN KEY (`assignedById`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Campaign` ADD CONSTRAINT `Campaign_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `Client`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Campaign` ADD CONSTRAINT `Campaign_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DropCowboyCampaign` ADD CONSTRAINT `DropCowboyCampaign_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `Client`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DropCowboyCampaignRecord` ADD CONSTRAINT `DropCowboyCampaignRecord_campaignId_fkey` FOREIGN KEY (`campaignId`) REFERENCES `DropCowboyCampaign`(`campaignId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DropCowboyCampaignRecord` ADD CONSTRAINT `DropCowboyCampaignRecord_importedFileId_fkey` FOREIGN KEY (`importedFileId`) REFERENCES `ImportedFile`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MauticClient` ADD CONSTRAINT `MauticClient_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `Client`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MauticContact` ADD CONSTRAINT `MauticContact_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `MauticClient`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MauticEmail` ADD CONSTRAINT `MauticEmail_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `MauticClient`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MauticSegment` ADD CONSTRAINT `MauticSegment_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `MauticClient`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MauticCampaign` ADD CONSTRAINT `MauticCampaign_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `MauticClient`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MauticSyncLog` ADD CONSTRAINT `MauticSyncLog_mauticClientId_fkey` FOREIGN KEY (`mauticClientId`) REFERENCES `MauticClient`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_ManagerEmployee` ADD CONSTRAINT `_ManagerEmployee_A_fkey` FOREIGN KEY (`A`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_ManagerEmployee` ADD CONSTRAINT `_ManagerEmployee_B_fkey` FOREIGN KEY (`B`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
