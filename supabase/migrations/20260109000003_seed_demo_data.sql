-- SnoutCloud: Demo/Seed Data
-- Two example hotels with different pricing structures

-- ============================================
-- HOTEL 1: Pawsome Palace (Standard weight brackets)
-- ============================================
INSERT INTO tenants (id, slug, name, logo_url, primary_color, secondary_color, address, city, state, country, postal_code, timezone, phone, email, description)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'pawsome-palace',
  'Pawsome Palace',
  NULL,
  '#6366F1',
  '#EC4899',
  '123 Bark Street',
  'San Francisco',
  'CA',
  'USA',
  '94102',
  'America/Los_Angeles',
  '+1 (415) 555-0123',
  'hello@pawsomepalace.com',
  'Luxury boarding for your furry family members. We treat every dog like royalty with spacious suites, outdoor play areas, and 24/7 care.'
);

-- Kennels for Pawsome Palace
INSERT INTO kennels (tenant_id, name, size, max_weight_kg, description) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Cozy Corner 1', 'small', 10, 'Perfect for small breeds'),
  ('a0000000-0000-0000-0000-000000000001', 'Cozy Corner 2', 'small', 10, 'Perfect for small breeds'),
  ('a0000000-0000-0000-0000-000000000001', 'Cozy Corner 3', 'small', 10, 'Perfect for small breeds'),
  ('a0000000-0000-0000-0000-000000000001', 'Standard Suite 1', 'medium', 25, 'Comfortable space for medium dogs'),
  ('a0000000-0000-0000-0000-000000000001', 'Standard Suite 2', 'medium', 25, 'Comfortable space for medium dogs'),
  ('a0000000-0000-0000-0000-000000000001', 'Standard Suite 3', 'medium', 25, 'Comfortable space for medium dogs'),
  ('a0000000-0000-0000-0000-000000000001', 'Standard Suite 4', 'medium', 25, 'Comfortable space for medium dogs'),
  ('a0000000-0000-0000-0000-000000000001', 'Deluxe Den 1', 'large', 45, 'Spacious room for large breeds'),
  ('a0000000-0000-0000-0000-000000000001', 'Deluxe Den 2', 'large', 45, 'Spacious room for large breeds'),
  ('a0000000-0000-0000-0000-000000000001', 'Royal Room', 'xlarge', NULL, 'Our largest suite for giant breeds');

-- Pricing brackets for Pawsome Palace (4 tiers: 0-10, 10-25, 25-45, 45+)
INSERT INTO pricing_brackets (tenant_id, name, min_weight_kg, max_weight_kg, daily_rate, sort_order) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Small (Under 10kg)', 0, 10, 45.00, 1),
  ('a0000000-0000-0000-0000-000000000001', 'Medium (10-25kg)', 10, 25, 55.00, 2),
  ('a0000000-0000-0000-0000-000000000001', 'Large (25-45kg)', 25, 45, 65.00, 3),
  ('a0000000-0000-0000-0000-000000000001', 'Giant (45kg+)', 45, NULL, 80.00, 4);

-- Add-ons for Pawsome Palace
INSERT INTO addons (tenant_id, name, description, price, addon_type) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Pickup Service', 'We''ll pick up your dog from your home', 25.00, 'flat'),
  ('a0000000-0000-0000-0000-000000000001', 'Drop-off Service', 'We''ll deliver your dog back home', 25.00, 'flat'),
  ('a0000000-0000-0000-0000-000000000001', 'Premium Grooming', 'Full grooming session including bath, brush, and nail trim', 45.00, 'per_stay'),
  ('a0000000-0000-0000-0000-000000000001', 'Extra Playtime', 'Additional 30-minute play session each day', 15.00, 'per_day'),
  ('a0000000-0000-0000-0000-000000000001', 'Gourmet Meals', 'Premium organic dog food upgrade', 10.00, 'per_day'),
  ('a0000000-0000-0000-0000-000000000001', 'Webcam Access', 'Watch your pup 24/7 via our webcam system', 5.00, 'per_day');

-- Pricing adjustments for Pawsome Palace
INSERT INTO pricing_adjustments (tenant_id, name, description, adjustment_type, calculation, value, min_stay_days, start_date, end_date) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Long Stay Discount', '10% off for stays of 7+ days', 'discount', 'percentage', 10, 7, NULL, NULL),
  ('a0000000-0000-0000-0000-000000000001', 'Extended Stay Discount', '15% off for stays of 14+ days', 'discount', 'percentage', 15, 14, NULL, NULL),
  ('a0000000-0000-0000-0000-000000000001', 'Holiday Surcharge', 'Peak season pricing for major holidays', 'surcharge', 'percentage', 20, NULL, '2026-12-20', '2027-01-05'),
  ('a0000000-0000-0000-0000-000000000001', 'Summer Peak', 'Summer high season surcharge', 'surcharge', 'percentage', 10, NULL, '2026-06-15', '2026-09-01');

-- ============================================
-- HOTEL 2: Woof & Wag Inn (Different weight brackets)
-- ============================================
INSERT INTO tenants (id, slug, name, logo_url, primary_color, secondary_color, address, city, state, country, postal_code, timezone, phone, email, description)
VALUES (
  'b0000000-0000-0000-0000-000000000002',
  'woof-wag-inn',
  'Woof & Wag Inn',
  NULL,
  '#059669',
  '#F59E0B',
  '456 Canine Court',
  'Austin',
  'TX',
  'USA',
  '78701',
  'America/Chicago',
  '+1 (512) 555-0456',
  'info@woofwaginn.com',
  'A cozy country retreat for dogs of all sizes. Featuring acres of outdoor space, swimming pond, and home-style care.'
);

-- Kennels for Woof & Wag Inn
INSERT INTO kennels (tenant_id, name, size, max_weight_kg, description) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'Tiny Terrace 1', 'small', 5, 'For toy breeds'),
  ('b0000000-0000-0000-0000-000000000002', 'Tiny Terrace 2', 'small', 5, 'For toy breeds'),
  ('b0000000-0000-0000-0000-000000000002', 'Small Snug 1', 'small', 15, 'Cozy spot for small dogs'),
  ('b0000000-0000-0000-0000-000000000002', 'Small Snug 2', 'small', 15, 'Cozy spot for small dogs'),
  ('b0000000-0000-0000-0000-000000000002', 'Medium Meadow 1', 'medium', 30, 'Room with a view'),
  ('b0000000-0000-0000-0000-000000000002', 'Medium Meadow 2', 'medium', 30, 'Room with a view'),
  ('b0000000-0000-0000-0000-000000000002', 'Medium Meadow 3', 'medium', 30, 'Room with a view'),
  ('b0000000-0000-0000-0000-000000000002', 'Large Lodge 1', 'large', NULL, 'Spacious cabin-style room'),
  ('b0000000-0000-0000-0000-000000000002', 'Large Lodge 2', 'large', NULL, 'Spacious cabin-style room');

-- Pricing brackets for Woof & Wag Inn (5 tiers: 0-5, 5-15, 15-30, 30-50, 50+)
INSERT INTO pricing_brackets (tenant_id, name, min_weight_kg, max_weight_kg, daily_rate, sort_order) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'Toy (Under 5kg)', 0, 5, 35.00, 1),
  ('b0000000-0000-0000-0000-000000000002', 'Small (5-15kg)', 5, 15, 42.00, 2),
  ('b0000000-0000-0000-0000-000000000002', 'Medium (15-30kg)', 15, 30, 50.00, 3),
  ('b0000000-0000-0000-0000-000000000002', 'Large (30-50kg)', 30, 50, 60.00, 4),
  ('b0000000-0000-0000-0000-000000000002', 'Extra Large (50kg+)', 50, NULL, 75.00, 5);

-- Add-ons for Woof & Wag Inn
INSERT INTO addons (tenant_id, name, description, price, addon_type) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'Airport Pickup', 'Pickup from Austin-Bergstrom Airport', 40.00, 'flat'),
  ('b0000000-0000-0000-0000-000000000002', 'Airport Drop-off', 'Drop-off at Austin-Bergstrom Airport', 40.00, 'flat'),
  ('b0000000-0000-0000-0000-000000000002', 'Bath & Brush', 'Basic grooming service', 30.00, 'per_stay'),
  ('b0000000-0000-0000-0000-000000000002', 'Pond Time', 'Supervised swimming in our pond', 12.00, 'per_day'),
  ('b0000000-0000-0000-0000-000000000002', 'Ranch Run', 'Extended outdoor playtime on our ranch', 18.00, 'per_day'),
  ('b0000000-0000-0000-0000-000000000002', 'Bedtime Snuggle', 'Staff cuddle time before bed', 8.00, 'per_day'),
  ('b0000000-0000-0000-0000-000000000002', 'Training Session', '30-minute basic training session', 35.00, 'flat');

-- Pricing adjustments for Woof & Wag Inn
INSERT INTO pricing_adjustments (tenant_id, name, description, adjustment_type, calculation, value, min_stay_days, start_date, end_date) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'Weekly Discount', '8% off for 7+ day stays', 'discount', 'percentage', 8, 7, NULL, NULL),
  ('b0000000-0000-0000-0000-000000000002', 'Monthly Discount', '20% off for 30+ day stays', 'discount', 'percentage', 20, 30, NULL, NULL),
  ('b0000000-0000-0000-0000-000000000002', 'Local Discount', '$5 off per day for Austin residents', 'discount', 'flat', 5, NULL, NULL, NULL),
  ('b0000000-0000-0000-0000-000000000002', 'Thanksgiving Week', 'Holiday pricing', 'surcharge', 'percentage', 15, NULL, '2026-11-23', '2026-11-29'),
  ('b0000000-0000-0000-0000-000000000002', 'Christmas/NY', 'Holiday pricing', 'surcharge', 'percentage', 25, NULL, '2026-12-22', '2027-01-03');

-- ============================================
-- SAMPLE OWNERS AND DOGS (for testing)
-- ============================================

-- Owners for Pawsome Palace
INSERT INTO owners (id, tenant_id, first_name, last_name, email, phone, city, state) VALUES
  ('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Sarah', 'Johnson', 'sarah.j@email.com', '+1 (415) 555-1001', 'San Francisco', 'CA'),
  ('c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Mike', 'Chen', 'mike.chen@email.com', '+1 (415) 555-1002', 'Oakland', 'CA');

-- Dogs for Pawsome Palace owners
INSERT INTO dogs (id, tenant_id, owner_id, name, breed, sex, weight_kg, is_neutered, vaccinations_up_to_date) VALUES
  ('d0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Bella', 'Golden Retriever', 'female', 28.5, true, true),
  ('d0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Max', 'French Bulldog', 'male', 12.0, true, true),
  ('d0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'Luna', 'Siberian Husky', 'female', 22.0, true, true);

-- Owners for Woof & Wag Inn
INSERT INTO owners (id, tenant_id, first_name, last_name, email, phone, city, state) VALUES
  ('c0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000002', 'Emily', 'Rodriguez', 'emily.r@email.com', '+1 (512) 555-2001', 'Austin', 'TX'),
  ('c0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000002', 'James', 'Wilson', 'james.w@email.com', '+1 (512) 555-2002', 'Round Rock', 'TX');

-- Dogs for Woof & Wag Inn owners
INSERT INTO dogs (id, tenant_id, owner_id, name, breed, sex, weight_kg, is_neutered, vaccinations_up_to_date) VALUES
  ('d0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000003', 'Cooper', 'Labrador Retriever', 'male', 32.0, true, true),
  ('d0000000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000003', 'Daisy', 'Chihuahua', 'female', 2.5, true, true),
  ('d0000000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000004', 'Rocky', 'German Shepherd', 'male', 38.0, true, true),
  ('d0000000-0000-0000-0000-000000000007', 'b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000004', 'Sadie', 'Beagle', 'female', 11.0, false, true);

-- ============================================
-- SAMPLE BOOKINGS
-- ============================================

-- Bookings for Pawsome Palace
INSERT INTO bookings (tenant_id, owner_id, dog_id, check_in_date, check_out_date, status, base_daily_rate, total_base_price, total_addons_price, total_adjustments, total_price, notes) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', '2026-01-15', '2026-01-20', 'confirmed', 65.00, 325.00, 45.00, 0, 370.00, 'Regular customer - Bella loves the outdoor area'),
  ('a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000003', '2026-01-18', '2026-01-25', 'confirmed', 55.00, 385.00, 70.00, -38.50, 416.50, 'Luna needs extra exercise');

-- Bookings for Woof & Wag Inn
INSERT INTO bookings (tenant_id, owner_id, dog_id, check_in_date, check_out_date, status, base_daily_rate, total_base_price, total_addons_price, total_adjustments, total_price, notes) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000004', '2026-01-12', '2026-01-14', 'checked_out', 60.00, 120.00, 24.00, 0, 144.00, 'Cooper enjoyed the pond!'),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000006', '2026-01-20', '2026-01-28', 'pending', 60.00, 480.00, 144.00, -49.92, 574.08, 'First time guest - needs extra attention');
