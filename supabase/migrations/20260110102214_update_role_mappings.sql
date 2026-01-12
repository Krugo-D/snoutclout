-- Update staff role mappings after adding 'employee' role
UPDATE staff_profiles SET role = 'admin' WHERE role = 'owner';
UPDATE staff_profiles SET role = 'employee' WHERE role = 'staff';

-- Update default to 'employee'
ALTER TABLE staff_profiles ALTER COLUMN role SET DEFAULT 'employee';