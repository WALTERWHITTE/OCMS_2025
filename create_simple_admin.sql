-- Create System Admin user with simple password
INSERT INTO user (user_name, user_email, password, user_dob) 
VALUES ('admin', 'admin@animehub.com', 'admin123', '1990-01-01')
ON DUPLICATE KEY UPDATE password = 'admin123';

-- Add SYSTEM_ADMIN role
INSERT INTO user_roles (user_id, role) 
SELECT user_id, 'SYSTEM_ADMIN' FROM user WHERE user_name = 'admin'
ON DUPLICATE KEY UPDATE role = 'SYSTEM_ADMIN';