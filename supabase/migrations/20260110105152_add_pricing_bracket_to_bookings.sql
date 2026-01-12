-- Add pricing bracket selection to bookings
ALTER TABLE bookings ADD COLUMN pricing_bracket_id UUID REFERENCES pricing_brackets(id) ON DELETE SET NULL;

-- Create index for better performance
CREATE INDEX idx_bookings_pricing_bracket_id ON bookings(pricing_bracket_id);