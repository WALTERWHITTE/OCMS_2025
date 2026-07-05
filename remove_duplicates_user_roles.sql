-- Remove duplicate entries from user_roles table
DELETE t1 FROM user_roles t1
INNER JOIN user_roles t2 
WHERE t1.user_id = t2.user_id 
AND t1.role = t2.role 
AND t1.id > t2.id;