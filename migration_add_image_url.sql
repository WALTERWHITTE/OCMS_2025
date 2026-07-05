-- Migration script to add image_url column to existing anime_character table
ALTER TABLE anime_character ADD COLUMN IF NOT EXISTS image_url VARCHAR(500);