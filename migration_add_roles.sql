-- Migration script to add roles to existing users
-- Run this after deploying the RBAC changes

-- Add role column if it doesn't exist (should be handled by JPA)
-- ALTER TABLE user ADD COLUMN role VARCHAR(255) DEFAULT 'DESIGNER';

-- Update existing users without roles to have DESIGNER role
UPDATE user SET role = 'DESIGNER' WHERE role IS NULL;

-- Insert into user_roles table for backward compatibility
INSERT IGNORE INTO user_roles (user_id, role_string)
SELECT user_id, 'DESIGNER' FROM user WHERE user_id NOT IN (SELECT user_id FROM user_roles);

-- Create the first system admin (if not exists)
INSERT INTO user (user_name, user_email, password, role, user_dob) 
VALUES ('admin', 'admin@animehub.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'SYSTEM_ADMIN', '1990-01-01')
ON DUPLICATE KEY UPDATE role = 'SYSTEM_ADMIN';

-- Insert admin role into user_roles table
INSERT INTO user_roles (user_id, role_string) 
SELECT user_id, 'SYSTEM_ADMIN' FROM user WHERE user_name = 'admin'
ON DUPLICATE KEY UPDATE role_string = 'SYSTEM_ADMIN';