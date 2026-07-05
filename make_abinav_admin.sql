-- Make Abinav (user_id 2) a System Admin
UPDATE user_roles SET role = 'SYSTEM_ADMIN' WHERE user_id = 2;

-- If no role exists, insert it
INSERT IGNORE INTO user_roles (user_id, role) VALUES (2, 'SYSTEM_ADMIN');