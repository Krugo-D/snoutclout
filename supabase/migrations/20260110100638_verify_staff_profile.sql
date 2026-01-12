-- Verify that the user has a staff profile for pawsome palace
INSERT INTO staff_profiles (user_id, tenant_id, role, first_name, last_name)
VALUES (
  'f120a34f-5e6e-46c2-9ae1-ea9b0c59745d',
  'a0000000-0000-0000-0000-000000000001',
  'manager',
  'Hotel',
  'Manager'
)
ON CONFLICT (user_id, tenant_id) DO UPDATE SET
  role = EXCLUDED.role,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  is_active = true;