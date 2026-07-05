-- Check Abinav's current data
SELECT * FROM user WHERE user_id = 2;
SELECT * FROM user_roles WHERE user_id = 2;

-- Fix Abinav's role (delete old roles first, then add SYSTEM_ADMIN)
DELETE FROM user_roles WHERE user_id = 2;
INSERT INTO user_roles (user_id, role) VALUES (2, 'SYSTEM_ADMIN');