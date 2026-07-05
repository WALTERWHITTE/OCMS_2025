-- Migration script to add updated_at column to existing anime_character table
ALTER TABLE anime_character ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NULL;