-- Fix SYSTEM_ADMIN role inconsistency
-- This script ensures that users with SYSTEM_ADMIN in user_roles table also have the correct role in the user table

-- Update user table role for users who have SYSTEM_ADMIN in user_roles
UPDATE user 
SET role = 'SYSTEM_ADMIN' 
WHERE user_id IN (
    SELECT DISTINCT user_id 
    FROM user_roles 
    WHERE role_string = 'SYSTEM_ADMIN'
);

-- Ensure user_roles table has correct entries for SYSTEM_ADMIN users
INSERT IGNORE INTO user_roles (user_id, role_string)
SELECT user_id, 'SYSTEM_ADMIN'
FROM user 
WHERE role = 'SYSTEM_ADMIN';

-- Remove any conflicting roles for SYSTEM_ADMIN users
DELETE FROM user_roles 
WHERE user_id IN (
    SELECT user_id FROM user WHERE role = 'SYSTEM_ADMIN'
) AND role_string != 'SYSTEM_ADMIN';