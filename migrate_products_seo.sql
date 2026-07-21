-- Products SEO Migration Script
-- MySQL 8.x compatible (no IF NOT EXISTS for ADD COLUMN)

USE zaynco_db;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='canonical_url');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN canonical_url VARCHAR(500)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='og_title');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN og_title VARCHAR(255)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='og_desc');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN og_desc TEXT', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='focus_keyword');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN focus_keyword VARCHAR(255)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='schema_json');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN schema_json JSON', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT 'Products SEO migration applied successfully!' as status;
