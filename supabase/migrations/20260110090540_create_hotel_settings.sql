-- Create hotel settings table for per-hotel configuration
CREATE TABLE hotel_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Feature toggles
  enable_vaccination_field BOOLEAN DEFAULT false,
  enable_special_needs BOOLEAN DEFAULT true,
  enable_feeding_instructions BOOLEAN DEFAULT true,
  enable_medications BOOLEAN DEFAULT true,
  enable_vet_info BOOLEAN DEFAULT false,
  enable_microchip BOOLEAN DEFAULT false,
  enable_weight_management BOOLEAN DEFAULT true,
  enable_breed_tracking BOOLEAN DEFAULT true,
  enable_color_field BOOLEAN DEFAULT false,

  -- Check-in features
  enable_pickup_service BOOLEAN DEFAULT false,
  enable_dropoff_service BOOLEAN DEFAULT false,
  enable_grooming BOOLEAN DEFAULT false,
  enable_training BOOLEAN DEFAULT false,
  enable_daycare BOOLEAN DEFAULT false,

  -- Capacity settings
  max_dogs_allowed INTEGER DEFAULT NULL, -- NULL means unlimited
  allow_overbooking BOOLEAN DEFAULT false,

  -- Business rules
  require_vaccination BOOLEAN DEFAULT false,
  require_weight BOOLEAN DEFAULT true,
  allow_past_checkin BOOLEAN DEFAULT false,

  -- Created/updated timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(tenant_id)
);

-- Create trigger to update updated_at
CREATE OR REPLACE FUNCTION update_hotel_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER hotel_settings_updated_at
  BEFORE UPDATE ON hotel_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_hotel_settings_updated_at();

-- Insert default settings for existing hotels
INSERT INTO hotel_settings (tenant_id)
SELECT id FROM tenants;