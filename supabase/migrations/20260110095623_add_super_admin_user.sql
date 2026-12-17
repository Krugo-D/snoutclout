-- Add the demo user as a super admin
INSERT INTO super_admins (user_id, email, first_name, last_name, is_active)
VALUES ('f120a34f-5e6e-46c2-9ae1-ea9b0c59745d', 'admin@example.com', 'Admin', 'User', true)
ON CONFLICT (user_id) DO NOTHING;