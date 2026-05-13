-- ============================================================
-- Kasir Modern - MySQL Schema
-- Catatan: file ini disediakan sebagai referensi. Aplikasi
-- juga dapat membuat skema otomatis lewat `npm run db:sync`
-- atau `npm run db:reset` (memakai Sequelize sync).
-- ============================================================

CREATE DATABASE IF NOT EXISTS `kasir_modern`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `kasir_modern`;

-- ----------------------------------------
-- Tabel: users
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `name` VARCHAR(100) NOT NULL,
  `passwordHash` VARCHAR(255) NOT NULL,
  `role` ENUM('admin','kasir') NOT NULL DEFAULT 'kasir',
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: menu_categories
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `menu_categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(80) NOT NULL UNIQUE,
  `description` VARCHAR(255),
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: menus
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `menus` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `description` VARCHAR(500),
  `price` DECIMAL(12,2) NOT NULL,
  `cost` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `imageUrl` VARCHAR(500),
  `categoryId` INT,
  `available` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  CONSTRAINT `fk_menus_category`
    FOREIGN KEY (`categoryId`) REFERENCES `menu_categories`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: ingredients
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `ingredients` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL UNIQUE,
  `unit` VARCHAR(20) NOT NULL DEFAULT 'pcs',
  `stock` DECIMAL(12,3) NOT NULL DEFAULT 0,
  `minStock` DECIMAL(12,3) NOT NULL DEFAULT 0,
  `costPerUnit` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: menu_recipes
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `menu_recipes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `menuId` INT NOT NULL,
  `ingredientId` INT NOT NULL,
  `quantity` DECIMAL(12,3) NOT NULL,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  UNIQUE KEY `uq_menu_ingredient` (`menuId`,`ingredientId`),
  CONSTRAINT `fk_recipe_menu`
    FOREIGN KEY (`menuId`) REFERENCES `menus`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_recipe_ingredient`
    FOREIGN KEY (`ingredientId`) REFERENCES `ingredients`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: transactions
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `transactions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(40) NOT NULL UNIQUE,
  `userId` INT,
  `subtotal` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `discount` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `tax` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `total` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `paid` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `change` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `status` ENUM('pending','paid','failed','cancelled') NOT NULL DEFAULT 'pending',
  `paymentStatus` ENUM('pending','paid','failed') NOT NULL DEFAULT 'pending',
  `paymentMethodCode` VARCHAR(40),
  `customerName` VARCHAR(120),
  `note` VARCHAR(500),
  `paidAt` DATETIME,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  CONSTRAINT `fk_trx_user`
    FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: transaction_details
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `transaction_details` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `transactionId` INT NOT NULL,
  `menuId` INT NOT NULL,
  `menuName` VARCHAR(120) NOT NULL,
  `price` DECIMAL(12,2) NOT NULL,
  `quantity` INT NOT NULL,
  `subtotal` DECIMAL(14,2) NOT NULL,
  `note` VARCHAR(255),
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  CONSTRAINT `fk_detail_trx`
    FOREIGN KEY (`transactionId`) REFERENCES `transactions`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_detail_menu`
    FOREIGN KEY (`menuId`) REFERENCES `menus`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: expense_categories
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `expense_categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(80) NOT NULL UNIQUE,
  `description` VARCHAR(255),
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: expenses
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `expenses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `categoryId` INT,
  `userId` INT,
  `title` VARCHAR(150) NOT NULL,
  `amount` DECIMAL(14,2) NOT NULL,
  `note` VARCHAR(500),
  `occurredAt` DATE NOT NULL,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  CONSTRAINT `fk_expense_category`
    FOREIGN KEY (`categoryId`) REFERENCES `expense_categories`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_expense_user`
    FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: payment_methods
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `payment_methods` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(40) NOT NULL UNIQUE,
  `name` VARCHAR(100) NOT NULL,
  `type` ENUM('cash','ewallet','qris','card') NOT NULL,
  `provider` VARCHAR(60),
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: payments
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `payments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `transactionId` INT NOT NULL,
  `paymentMethodId` INT,
  `methodCode` VARCHAR(40) NOT NULL,
  `amount` DECIMAL(14,2) NOT NULL,
  `status` ENUM('pending','paid','failed') NOT NULL DEFAULT 'pending',
  `referenceId` VARCHAR(120),
  `qrisPayload` TEXT,
  `qrisImage` LONGTEXT,
  `paidAt` DATETIME,
  `rawResponse` LONGTEXT,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  CONSTRAINT `fk_payment_trx`
    FOREIGN KEY (`transactionId`) REFERENCES `transactions`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_payment_method`
    FOREIGN KEY (`paymentMethodId`) REFERENCES `payment_methods`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------
-- Tabel: cashflow
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS `cashflow` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `type` ENUM('in','out') NOT NULL,
  `source` ENUM('transaction','expense','manual') NOT NULL,
  `amount` DECIMAL(14,2) NOT NULL,
  `description` VARCHAR(255),
  `occurredAt` DATETIME NOT NULL,
  `transactionId` INT,
  `expenseId` INT,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  INDEX `idx_cashflow_occurredAt` (`occurredAt`),
  INDEX `idx_cashflow_type` (`type`),
  INDEX `idx_cashflow_source` (`source`)
) ENGINE=InnoDB;
