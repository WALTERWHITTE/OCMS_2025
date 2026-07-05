-- Fix null roles in user_roles table
DELETE FROM user_roles WHERE role IS NULL;
INSERT INTO user_roles (user_id, role) 
SELECT DISTINCT user_id, 'DESIGNER' 
FROM user 
WHERE user_id NOT IN (SELECT user_id FROM user_roles WHERE role IS NOT NULL);