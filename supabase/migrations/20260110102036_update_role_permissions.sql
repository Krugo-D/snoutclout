-- Update role permissions for new hierarchy
-- admin: can do everything
-- manager: can do most things (settings, checkins, etc.)
-- employee: can do basic operations (checkins, dogs, bookings)

CREATE OR REPLACE FUNCTION has_tenant_role(tenant UUID, required_role staff_role)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM staff_profiles
    WHERE user_id = auth.uid()
      AND tenant_id = tenant
      AND is_active = true
      AND (
        role = 'admin' -- admin can do everything
        OR (role = 'manager' AND required_role IN ('manager', 'employee')) -- manager can do manager/employee level tasks
        OR (role = 'employee' AND required_role = 'employee') -- employee can do employee tasks
      )
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;