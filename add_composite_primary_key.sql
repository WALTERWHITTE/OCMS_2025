-- Drop the id column and add composite primary key
ALTER TABLE user_roles DROP COLUMN id;
ALTER TABLE user_roles ADD PRIMARY KEY (user_id, role);