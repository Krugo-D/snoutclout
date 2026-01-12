import { z } from 'zod'

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export type LoginInput = z.infer<typeof loginSchema>

// Booking request schema (public)
export const bookingRequestSchema = z.object({
  tenantId: z.string().uuid(),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  checkOutDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  
  // Owner info
  ownerFirstName: z.string().min(1, 'First name is required').max(100),
  ownerLastName: z.string().min(1, 'Last name is required').max(100),
  ownerEmail: z.string().email('Invalid email address'),
  ownerPhone: z.string().optional(),
  
  // Dog info
  dogName: z.string().min(1, 'Dog name is required').max(100),
  dogBreed: z.string().optional(),
  dogWeightKg: z.number().positive('Weight must be positive').max(200),
  dogSex: z.enum(['male', 'female']),
  dogIsNeutered: z.boolean(),
  dogSpecialNeeds: z.string().optional(),
  color: z.string().optional(),
  
  // Add-ons
  selectedAddons: z.array(z.object({
    addonId: z.string().uuid(),
    quantity: z.number().int().positive().default(1),
  })).default([]),
  
  // Notes
  notes: z.string().optional(),
}).refine(data => {
  const checkIn = new Date(data.checkInDate)
  const checkOut = new Date(data.checkOutDate)
  return checkOut > checkIn
}, {
  message: 'Check-out date must be after check-in date',
  path: ['checkOutDate'],
}).refine(data => {
  const checkIn = new Date(data.checkInDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return checkIn >= today
}, {
  message: 'Check-in date cannot be in the past',
  path: ['checkInDate'],
})

export type BookingRequestInput = z.infer<typeof bookingRequestSchema>

// Admin booking schema
export const adminBookingSchema = z.object({
  ownerId: z.string().min(1, 'Owner is required'),
  dogId: z.string().min(1, 'Dog is required'),
  kennelId: z.string().uuid().optional(),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOutDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled']),
  notes: z.string().optional(),
  internalNotes: z.string().optional(),
  selectedAddons: z.array(z.object({
    addonId: z.string().uuid(),
    quantity: z.number().int().positive().default(1),
  })).default([]),
}).refine(data => {
  const checkIn = new Date(data.checkInDate)
  const checkOut = new Date(data.checkOutDate)
  return checkOut > checkIn
}, {
  message: 'Check-out date must be after check-in date',
  path: ['checkOutDate'],
})

export type AdminBookingInput = z.infer<typeof adminBookingSchema>

// Owner schema
export const ownerSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  notes: z.string().optional(),
})

export type OwnerInput = z.infer<typeof ownerSchema>

// Dog schema
export const dogSchema = z.object({
  ownerId: z.string().uuid(),
  name: z.string().min(1, 'Name is required').max(100),
  breed: z.string().optional(),
  sex: z.enum(['male', 'female']).optional(),
  dateOfBirth: z.string().optional(),
  weightKg: z.number().positive().max(200).optional(),
  color: z.string().optional(),
  microchipId: z.string().optional(),
  isNeutered: z.boolean().optional(),
  vaccinationsUpToDate: z.boolean().default(false),
  vaccinationExpiry: z.string().optional(),
  specialNeeds: z.string().optional(),
  feedingInstructions: z.string().optional(),
  medications: z.string().optional(),
  vetName: z.string().optional(),
  vetPhone: z.string().optional(),
})

export type DogInput = z.infer<typeof dogSchema>

// Pricing bracket schema
export const pricingBracketSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  minWeightKg: z.number().min(0, 'Min weight must be 0 or greater'),
  maxWeightKg: z.number().positive().optional().nullable(),
  dailyRate: z.number().positive('Daily rate must be positive'),
  sortOrder: z.number().int().default(0),
}).refine(data => {
  if (data.maxWeightKg !== null && data.maxWeightKg !== undefined) {
    return data.maxWeightKg > data.minWeightKg
  }
  return true
}, {
  message: 'Max weight must be greater than min weight',
  path: ['maxWeightKg'],
})

export type PricingBracketInput = z.infer<typeof pricingBracketSchema>

// Addon schema
export const addonSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  addonType: z.enum(['flat', 'per_day', 'per_stay']),
})

export type AddonInput = z.infer<typeof addonSchema>

// Kennel schema
export const kennelSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  size: z.enum(['small', 'medium', 'large', 'xlarge']),
  maxWeightKg: z.number().positive().optional().nullable(),
  description: z.string().optional(),
})

export type KennelInput = z.infer<typeof kennelSchema>

// Availability block schema
export const availabilityBlockSchema = z.object({
  kennelId: z.string().uuid().optional().nullable(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().optional(),
}).refine(data => {
  const start = new Date(data.startDate)
  const end = new Date(data.endDate)
  return end > start
}, {
  message: 'End date must be after start date',
  path: ['endDate'],
})

export type AvailabilityBlockInput = z.infer<typeof availabilityBlockSchema>

// Tenant settings schema
export const tenantSettingsSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  slug: z.string().min(1).max(63).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format'),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format'),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().default('USA'),
  postalCode: z.string().optional(),
  timezone: z.string().default('America/New_York'),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  website: z.string().url().optional().or(z.literal('')),
  description: z.string().optional(),
})

export type TenantSettingsInput = z.infer<typeof tenantSettingsSchema>

// Hotel settings schema
export const hotelSettingsSchema = z.object({
  enable_vaccination_field: z.boolean().default(false),
  enable_special_needs: z.boolean().default(true),
  enable_feeding_instructions: z.boolean().default(true),
  enable_medications: z.boolean().default(true),
  enable_vet_info: z.boolean().default(false),
  enable_microchip: z.boolean().default(false),
  enable_weight_management: z.boolean().default(true),
  enable_breed_tracking: z.boolean().default(true),
  enable_color_field: z.boolean().default(false),
  enable_pickup_service: z.boolean().default(false),
  enable_dropoff_service: z.boolean().default(false),
  enable_grooming: z.boolean().default(false),
  enable_training: z.boolean().default(false),
  enable_daycare: z.boolean().default(false),
  max_dogs_allowed: z.number().int().positive().nullable().optional(),
  allow_overbooking: z.boolean().default(false),
  require_vaccination: z.boolean().default(false),
  require_weight: z.boolean().default(true),
  allow_past_checkin: z.boolean().default(false),
})

export type HotelSettingsInput = z.infer<typeof hotelSettingsSchema>
