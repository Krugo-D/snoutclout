-- Add pricing model support to hotel settings
ALTER TABLE hotel_settings ADD COLUMN pricing_model TEXT DEFAULT 'weight_based' CHECK (pricing_model IN ('weight_based', 'kennel_based'));

-- Add daily rate to kennels for kennel-based pricing
ALTER TABLE kennels ADD COLUMN daily_rate DECIMAL(10,2);

-- Create index for pricing model queries
CREATE INDEX idx_hotel_settings_pricing_model ON hotel_settings(pricing_model);