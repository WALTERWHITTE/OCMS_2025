-- Restore null roles for users who had them before
DELETE FROM user_roles WHERE role = 'DESIGNER';
INSERT INTO user_roles (user_id, role) VALUES 
(1, NULL),
(2, NULL),
(3, NULL),
(4, NULL),
(5, NULL),
(6, NULL),
(7, NULL),
(8, NULL),
(9, NULL),
(10, NULL),
(11, NULL),
(12, NULL);