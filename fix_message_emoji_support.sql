-- Fix emoji support in messages table
ALTER TABLE message MODIFY COLUMN content TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;