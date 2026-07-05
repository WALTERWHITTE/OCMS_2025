-- Create initial System Administrator
-- Run this SQL script to create the first System Admin user
-- Password: admin123 (encoded with BCrypt)

INSERT INTO user (user_name, user_email, password, role, user_dob) 
VALUES ('admin', 'admin@animehub.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'SYSTEM_ADMIN', '1990-01-01')
ON DUPLICATE KEY UPDATE role = 'SYSTEM_ADMIN';

-- Insert role into user_roles table for backward compatibility
INSERT INTO user_roles (user_id, role_string) 
SELECT user_id, 'SYSTEM_ADMIN' FROM user WHERE user_name = 'admin'
ON DUPLICATE KEY UPDATE role_string = 'SYSTEM_ADMIN';