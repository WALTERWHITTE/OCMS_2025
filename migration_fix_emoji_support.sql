-- Fix emoji support in comments table
ALTER TABLE comments MODIFY COLUMN content TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Also fix other text fields that might need emoji support
ALTER TABLE user MODIFY COLUMN bio TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE anime_character MODIFY COLUMN character_name VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE anime_character MODIFY COLUMN anime_series VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE anime_character MODIFY COLUMN role VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;