-- SnoutCloud: Row Level Security Policies
-- Ensures multi-tenant data isolation

-- Enable RLS on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE kennels ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_brackets ENABLE ROW LEVEL SECURITY;
ALTER TABLE addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE dogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Get current user's tenant IDs (a user could work at multiple hotels)
CREATE OR REPLACE FUNCTION get_user_tenant_ids()
RETURNS SETOF UUID AS $$
  SELECT tenant_id FROM staff_profiles WHERE user_id = auth.uid() AND is_active = true;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Check if user has specific role in a tenant
CREATE OR REPLACE FUNCTION has_tenant_role(tenant UUID, required_role staff_role)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM staff_profiles 
    WHERE user_id = auth.uid() 
      AND tenant_id = tenant 
      AND is_active = true
      AND (
        role = required_role 
        OR role = 'owner' 
        OR (role = 'admin' AND required_role = 'staff')
      )
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Check if user belongs to tenant
CREATE OR REPLACE FUNCTION belongs_to_tenant(tenant UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM staff_profiles 
    WHERE user_id = auth.uid() 
      AND tenant_id = tenant 
      AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================
-- TENANTS POLICIES
-- ============================================

-- Public: Anyone can read active tenants (for public booking pages)
CREATE POLICY "Public can view active tenants"
  ON tenants FOR SELECT
  USING (is_active = true);

-- Staff: Can update their own tenant
CREATE POLICY "Staff can update own tenant"
  ON tenants FOR UPDATE
  USING (has_tenant_role(id, 'admin'))
  WITH CHECK (has_tenant_role(id, 'admin'));

-- ============================================
-- STAFF PROFILES POLICIES
-- ============================================

-- Staff can view profiles in their tenant
CREATE POLICY "Staff can view tenant profiles"
  ON staff_profiles FOR SELECT
  USING (belongs_to_tenant(tenant_id));

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON staff_profiles FOR SELECT
  USING (user_id = auth.uid());

-- Admins/Owners can manage staff in their tenant
CREATE POLICY "Admins can insert staff"
  ON staff_profiles FOR INSERT
  WITH CHECK (has_tenant_role(tenant_id, 'admin'));

CREATE POLICY "Admins can update staff"
  ON staff_profiles FOR UPDATE
  USING (has_tenant_role(tenant_id, 'admin'))
  WITH CHECK (has_tenant_role(tenant_id, 'admin'));

CREATE POLICY "Owners can delete staff"
  ON staff_profiles FOR DELETE
  USING (has_tenant_role(tenant_id, 'owner'));

-- ============================================
-- KENNELS POLICIES
-- ============================================

-- Public can view kennels for booking
CREATE POLICY "Public can view active kennels"
  ON kennels FOR SELECT
  USING (is_active = true);

-- Staff can manage kennels in their tenant
CREATE POLICY "Staff can insert kennels"
  ON kennels FOR INSERT
  WITH CHECK (belongs_to_tenant(tenant_id));

CREATE POLICY "Staff can update kennels"
  ON kennels FOR UPDATE
  USING (belongs_to_tenant(tenant_id))
  WITH CHECK (belongs_to_tenant(tenant_id));

CREATE POLICY "Admins can delete kennels"
  ON kennels FOR DELETE
  USING (has_tenant_role(tenant_id, 'admin'));

-- ============================================
-- PRICING BRACKETS POLICIES
-- ============================================

-- Public can view active pricing (for cost calculator)
CREATE POLICY "Public can view active pricing"
  ON pricing_brackets FOR SELECT
  USING (is_active = true);

-- Admins can manage pricing
CREATE POLICY "Admins can insert pricing"
  ON pricing_brackets FOR INSERT
  WITH CHECK (has_tenant_role(tenant_id, 'admin'));

CREATE POLICY "Admins can update pricing"
  ON pricing_brackets FOR UPDATE
  USING (has_tenant_role(tenant_id, 'admin'))
  WITH CHECK (has_tenant_role(tenant_id, 'admin'));

CREATE POLICY "Admins can delete pricing"
  ON pricing_brackets FOR DELETE
  USING (has_tenant_role(tenant_id, 'admin'));

-- ============================================
-- ADDONS POLICIES
-- ============================================

-- Public can view active addons
CREATE POLICY "Public can view active addons"
  ON addons FOR SELECT
  USING (is_active = true);

-- Admins can manage addons
CREATE POLICY "Admins can insert addons"
  ON addons FOR INSERT
  WITH CHECK (has_tenant_role(tenant_id, 'admin'));

CREATE POLICY "Admins can update addons"
  ON addons FOR UPDATE
  USING (has_tenant_role(tenant_id, 'admin'))
  WITH CHECK (has_tenant_role(tenant_id, 'admin'));

CREATE POLICY "Admins can delete addons"
  ON addons FOR DELETE
  USING (has_tenant_role(tenant_id, 'admin'));

-- ============================================
-- PRICING ADJUSTMENTS POLICIES
-- ============================================

-- Public can view active adjustments
CREATE POLICY "Public can view active adjustments"
  ON pricing_adjustments FOR SELECT
  USING (is_active = true);

-- Admins can manage adjustments
CREATE POLICY "Admins can insert adjustments"
  ON pricing_adjustments FOR INSERT
  WITH CHECK (has_tenant_role(tenant_id, 'admin'));

CREATE POLICY "Admins can update adjustments"
  ON pricing_adjustments FOR UPDATE
  USING (has_tenant_role(tenant_id, 'admin'))
  WITH CHECK (has_tenant_role(tenant_id, 'admin'));

CREATE POLICY "Admins can delete adjustments"
  ON pricing_adjustments FOR DELETE
  USING (has_tenant_role(tenant_id, 'admin'));

-- ============================================
-- OWNERS POLICIES
-- ============================================

-- Staff can view owners in their tenant
CREATE POLICY "Staff can view owners"
  ON owners FOR SELECT
  USING (belongs_to_tenant(tenant_id));

-- Staff can manage owners
CREATE POLICY "Staff can insert owners"
  ON owners FOR INSERT
  WITH CHECK (belongs_to_tenant(tenant_id));

CREATE POLICY "Staff can update owners"
  ON owners FOR UPDATE
  USING (belongs_to_tenant(tenant_id))
  WITH CHECK (belongs_to_tenant(tenant_id));

-- Admins can delete owners
CREATE POLICY "Admins can delete owners"
  ON owners FOR DELETE
  USING (has_tenant_role(tenant_id, 'admin'));

-- ============================================
-- DOGS POLICIES
-- ============================================

-- Staff can view dogs in their tenant
CREATE POLICY "Staff can view dogs"
  ON dogs FOR SELECT
  USING (belongs_to_tenant(tenant_id));

-- Staff can manage dogs
CREATE POLICY "Staff can insert dogs"
  ON dogs FOR INSERT
  WITH CHECK (belongs_to_tenant(tenant_id));

CREATE POLICY "Staff can update dogs"
  ON dogs FOR UPDATE
  USING (belongs_to_tenant(tenant_id))
  WITH CHECK (belongs_to_tenant(tenant_id));

-- Admins can delete dogs
CREATE POLICY "Admins can delete dogs"
  ON dogs FOR DELETE
  USING (has_tenant_role(tenant_id, 'admin'));

-- ============================================
-- BOOKINGS POLICIES
-- ============================================

-- Staff can view bookings in their tenant
CREATE POLICY "Staff can view bookings"
  ON bookings FOR SELECT
  USING (belongs_to_tenant(tenant_id));

-- Staff can create bookings
CREATE POLICY "Staff can insert bookings"
  ON bookings FOR INSERT
  WITH CHECK (belongs_to_tenant(tenant_id));

-- Staff can update bookings
CREATE POLICY "Staff can update bookings"
  ON bookings FOR UPDATE
  USING (belongs_to_tenant(tenant_id))
  WITH CHECK (belongs_to_tenant(tenant_id));

-- Admins can delete bookings
CREATE POLICY "Admins can delete bookings"
  ON bookings FOR DELETE
  USING (has_tenant_role(tenant_id, 'admin'));

-- ============================================
-- BOOKING ADDONS POLICIES
-- ============================================

-- Staff can view booking addons (through booking access)
CREATE POLICY "Staff can view booking addons"
  ON booking_addons FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = booking_addons.booking_id 
        AND belongs_to_tenant(bookings.tenant_id)
    )
  );

-- Staff can manage booking addons
CREATE POLICY "Staff can insert booking addons"
  ON booking_addons FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = booking_addons.booking_id 
        AND belongs_to_tenant(bookings.tenant_id)
    )
  );

CREATE POLICY "Staff can update booking addons"
  ON booking_addons FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = booking_addons.booking_id 
        AND belongs_to_tenant(bookings.tenant_id)
    )
  );

CREATE POLICY "Staff can delete booking addons"
  ON booking_addons FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = booking_addons.booking_id 
        AND belongs_to_tenant(bookings.tenant_id)
    )
  );

-- ============================================
-- BOOKING ADJUSTMENTS POLICIES
-- ============================================

-- Staff can view booking adjustments
CREATE POLICY "Staff can view booking adjustments"
  ON booking_adjustments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = booking_adjustments.booking_id 
        AND belongs_to_tenant(bookings.tenant_id)
    )
  );

-- Staff can manage booking adjustments
CREATE POLICY "Staff can insert booking adjustments"
  ON booking_adjustments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = booking_adjustments.booking_id 
        AND belongs_to_tenant(bookings.tenant_id)
    )
  );

CREATE POLICY "Staff can update booking adjustments"
  ON booking_adjustments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = booking_adjustments.booking_id 
        AND belongs_to_tenant(bookings.tenant_id)
    )
  );

CREATE POLICY "Staff can delete booking adjustments"
  ON booking_adjustments FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = booking_adjustments.booking_id 
        AND belongs_to_tenant(bookings.tenant_id)
    )
  );

-- ============================================
-- AVAILABILITY BLOCKS POLICIES
-- ============================================

-- Public can view blocks (for availability calculation)
CREATE POLICY "Public can view availability blocks"
  ON availability_blocks FOR SELECT
  USING (true);

-- Staff can manage blocks
CREATE POLICY "Staff can insert blocks"
  ON availability_blocks FOR INSERT
  WITH CHECK (belongs_to_tenant(tenant_id));

CREATE POLICY "Staff can update blocks"
  ON availability_blocks FOR UPDATE
  USING (belongs_to_tenant(tenant_id))
  WITH CHECK (belongs_to_tenant(tenant_id));

CREATE POLICY "Staff can delete blocks"
  ON availability_blocks FOR DELETE
  USING (belongs_to_tenant(tenant_id));

-- ============================================
-- AUDIT LOG POLICIES
-- ============================================

-- Staff can view audit log for their tenant
CREATE POLICY "Staff can view audit log"
  ON audit_log FOR SELECT
  USING (belongs_to_tenant(tenant_id));

-- System can insert audit log entries (using service role)
CREATE POLICY "System can insert audit log"
  ON audit_log FOR INSERT
  WITH CHECK (true);

-- ============================================
-- PUBLIC BOOKING POLICIES (for anonymous booking requests)
-- ============================================

-- Allow public to insert owners (for booking requests)
CREATE POLICY "Public can create owners for booking"
  ON owners FOR INSERT
  WITH CHECK (true);

-- Allow public to insert dogs (for booking requests)
CREATE POLICY "Public can create dogs for booking"
  ON dogs FOR INSERT
  WITH CHECK (true);

-- Allow public to insert bookings (pending status only)
CREATE POLICY "Public can create pending bookings"
  ON bookings FOR INSERT
  WITH CHECK (status = 'pending');

-- Allow public to insert booking addons
CREATE POLICY "Public can add booking addons"
  ON booking_addons FOR INSERT
  WITH CHECK (true);
