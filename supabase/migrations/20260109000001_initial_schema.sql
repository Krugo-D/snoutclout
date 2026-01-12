-- SnoutCloud: Multi-tenant Dog Hotel Management System
-- Initial Schema Migration

-- Enable required extensions (Supabase has gen_random_uuid() built-in via pgcrypto)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp"; -- Not needed, using gen_random_uuid() instead

-- ============================================
-- TENANTS (Dog Hotels)
-- ============================================
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(63) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  logo_url TEXT,
  primary_color VARCHAR(7) DEFAULT '#4F46E5',
  secondary_color VARCHAR(7) DEFAULT '#10B981',
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100) DEFAULT 'USA',
  postal_code VARCHAR(20),
  timezone VARCHAR(50) DEFAULT 'America/New_York',
  phone VARCHAR(30),
  email VARCHAR(255),
  website VARCHAR(255),
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- STAFF PROFILES (Maps Supabase Auth to Tenant)
-- ============================================
CREATE TYPE staff_role AS ENUM ('owner', 'admin', 'staff');

CREATE TABLE staff_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role staff_role NOT NULL DEFAULT 'staff',
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(30),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, tenant_id)
);

CREATE INDEX idx_staff_profiles_user_id ON staff_profiles(user_id);
CREATE INDEX idx_staff_profiles_tenant_id ON staff_profiles(tenant_id);

-- ============================================
-- KENNELS/ROOMS (Capacity Units)
-- ============================================
CREATE TYPE kennel_size AS ENUM ('small', 'medium', 'large', 'xlarge');

CREATE TABLE kennels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  size kennel_size NOT NULL,
  max_weight_kg DECIMAL(5,2),
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_kennels_tenant_id ON kennels(tenant_id);

-- ============================================
-- PRICING BRACKETS (Weight-based pricing per tenant)
-- ============================================
CREATE TABLE pricing_brackets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  min_weight_kg DECIMAL(5,2) NOT NULL,
  max_weight_kg DECIMAL(5,2), -- NULL means no upper limit
  daily_rate DECIMAL(10,2) NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_pricing_brackets_tenant_id ON pricing_brackets(tenant_id);

-- ============================================
-- ADD-ONS (Optional services per tenant)
-- ============================================
CREATE TYPE addon_type AS ENUM ('flat', 'per_day', 'per_stay');

CREATE TABLE addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  addon_type addon_type NOT NULL DEFAULT 'flat',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_addons_tenant_id ON addons(tenant_id);

-- ============================================
-- SURCHARGES / DISCOUNTS
-- ============================================
CREATE TYPE adjustment_type AS ENUM ('surcharge', 'discount');
CREATE TYPE adjustment_calculation AS ENUM ('percentage', 'flat');

CREATE TABLE pricing_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  adjustment_type adjustment_type NOT NULL,
  calculation adjustment_calculation NOT NULL DEFAULT 'percentage',
  value DECIMAL(10,2) NOT NULL, -- percentage (e.g., 10 for 10%) or flat amount
  min_stay_days INTEGER, -- For long-stay discounts
  start_date DATE, -- For holiday surcharges
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_pricing_adjustments_tenant_id ON pricing_adjustments(tenant_id);

-- ============================================
-- OWNERS (Dog owners / customers)
-- ============================================
CREATE TABLE owners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Optional: if they have an account
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  postal_code VARCHAR(20),
  emergency_contact_name VARCHAR(200),
  emergency_contact_phone VARCHAR(30),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);

CREATE INDEX idx_owners_tenant_id ON owners(tenant_id);
CREATE INDEX idx_owners_email ON owners(tenant_id, email);

-- ============================================
-- DOGS
-- ============================================
CREATE TYPE dog_sex AS ENUM ('male', 'female');

CREATE TABLE dogs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  breed VARCHAR(100),
  sex dog_sex,
  date_of_birth DATE,
  weight_kg DECIMAL(5,2),
  color VARCHAR(50),
  microchip_id VARCHAR(50),
  is_neutered BOOLEAN,
  vaccinations_up_to_date BOOLEAN DEFAULT false,
  vaccination_expiry DATE,
  special_needs TEXT,
  feeding_instructions TEXT,
  medications TEXT,
  vet_name VARCHAR(200),
  vet_phone VARCHAR(30),
  photo_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_dogs_tenant_id ON dogs(tenant_id);
CREATE INDEX idx_dogs_owner_id ON dogs(owner_id);

-- ============================================
-- BOOKINGS
-- ============================================
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled');

CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES owners(id) ON DELETE RESTRICT,
  dog_id UUID NOT NULL REFERENCES dogs(id) ON DELETE RESTRICT,
  kennel_id UUID REFERENCES kennels(id) ON DELETE SET NULL,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  status booking_status NOT NULL DEFAULT 'pending',
  base_daily_rate DECIMAL(10,2) NOT NULL,
  total_base_price DECIMAL(10,2) NOT NULL,
  total_addons_price DECIMAL(10,2) DEFAULT 0,
  total_adjustments DECIMAL(10,2) DEFAULT 0, -- Can be negative for discounts
  total_price DECIMAL(10,2) NOT NULL,
  notes TEXT,
  internal_notes TEXT,
  created_by UUID REFERENCES staff_profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_dates CHECK (check_out_date > check_in_date)
);

CREATE INDEX idx_bookings_tenant_id ON bookings(tenant_id);
CREATE INDEX idx_bookings_dates ON bookings(tenant_id, check_in_date, check_out_date);
CREATE INDEX idx_bookings_status ON bookings(tenant_id, status);
CREATE INDEX idx_bookings_dog_id ON bookings(dog_id);

-- ============================================
-- BOOKING ADD-ONS (Selected add-ons for a booking)
-- ============================================
CREATE TABLE booking_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  addon_id UUID NOT NULL REFERENCES addons(id) ON DELETE RESTRICT,
  quantity INTEGER DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_booking_addons_booking_id ON booking_addons(booking_id);

-- ============================================
-- BOOKING ADJUSTMENTS (Applied surcharges/discounts)
-- ============================================
CREATE TABLE booking_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  adjustment_id UUID REFERENCES pricing_adjustments(id) ON DELETE SET NULL,
  name VARCHAR(100) NOT NULL,
  adjustment_type adjustment_type NOT NULL,
  amount DECIMAL(10,2) NOT NULL, -- Actual calculated amount
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_booking_adjustments_booking_id ON booking_adjustments(booking_id);

-- ============================================
-- AVAILABILITY BLOCKS (Manual blocks for maintenance, etc.)
-- ============================================
CREATE TABLE availability_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  kennel_id UUID REFERENCES kennels(id) ON DELETE CASCADE, -- NULL means all kennels
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  created_by UUID REFERENCES staff_profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_availability_blocks_tenant_id ON availability_blocks(tenant_id);
CREATE INDEX idx_availability_blocks_dates ON availability_blocks(tenant_id, start_date, end_date);

-- ============================================
-- AUDIT LOG
-- ============================================
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL,
  table_name VARCHAR(50),
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_log_tenant_id ON audit_log(tenant_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);

-- ============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_staff_profiles_updated_at BEFORE UPDATE ON staff_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_kennels_updated_at BEFORE UPDATE ON kennels FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pricing_brackets_updated_at BEFORE UPDATE ON pricing_brackets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_addons_updated_at BEFORE UPDATE ON addons FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pricing_adjustments_updated_at BEFORE UPDATE ON pricing_adjustments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_owners_updated_at BEFORE UPDATE ON owners FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dogs_updated_at BEFORE UPDATE ON dogs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
