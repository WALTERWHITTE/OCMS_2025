-- Create System Admin user
-- Password: admin123 (BCrypt encoded)
INSERT INTO user (user_name, user_email, password, user_dob) 
VALUES ('admin', 'admin@animehub.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', '1990-01-01')
ON DUPLICATE KEY UPDATE user_name = 'admin';

-- Add SYSTEM_ADMIN role
INSERT INTO user_roles (user_id, role) 
SELECT user_id, 'SYSTEM_ADMIN' FROM user WHERE user_name = 'admin'
ON DUPLICATE KEY UPDATE role = 'SYSTEM_ADMIN';