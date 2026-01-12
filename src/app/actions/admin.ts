'use server'

import { createClient } from '@/lib/supabase/server'
import {
  kennelSchema,
  pricingBracketSchema,
  addonSchema,
  availabilityBlockSchema,
  tenantSettingsSchema
} from '@/lib/validations'
import type { HotelSettings, HotelSettingsInsert, HotelSettingsUpdate } from '@/types/database'
import { getStaffProfile, type StaffProfileWithTenant } from './auth'
import { revalidatePath } from 'next/cache'

// Helper to get tenant context
async function getTenantContext(): Promise<{ profile: StaffProfileWithTenant; tenantId: string } | null> {
  // For demo purposes, always return the demo profile
  const profile = await getStaffProfile()
  return profile ? { profile, tenantId: profile.tenant_id } : null
}

// Kennels
export async function getKennels() {
  // Return demo kennel data
  return [
    {
      id: 'demo-kennel-1',
      tenant_id: 'demo-tenant-id',
      name: 'Suite A',
      size: 'small' as const,
      max_weight_kg: 10,
      daily_rate: null,
      description: null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'demo-kennel-2',
      tenant_id: 'demo-tenant-id',
      name: 'Suite B',
      size: 'medium' as const,
      max_weight_kg: 25,
      daily_rate: null,
      description: null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'demo-kennel-3',
      tenant_id: 'demo-tenant-id',
      name: 'Suite C',
      size: 'large' as const,
      max_weight_kg: 50,
      daily_rate: null,
      description: null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]
}

export async function createKennel(input: unknown) {
  // For demo purposes, simulate successful creation
  console.log('Demo: Kennel created', input)

  revalidatePath('/app/settings')
  return { success: true }
}

export async function updateKennel(id: string, input: unknown) {
  // For demo purposes, simulate successful update
  console.log('Demo: Kennel updated', id, input)

  revalidatePath('/app/settings')
  return { success: true }
}

export async function deleteKennel(id: string) {
  // For demo purposes, simulate successful deletion
  console.log('Demo: Kennel deleted', id)

  revalidatePath('/app/settings')
  return { success: true }
}

// Pricing Brackets
export async function getPricingBrackets() {
  // Return demo pricing bracket data
  return [
    {
      id: 'demo-bracket-1',
      tenant_id: 'demo-tenant-id',
      name: 'Small Dogs',
      min_weight_kg: 0,
      max_weight_kg: 10,
      daily_rate: 35,
      sort_order: 1,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'demo-bracket-2',
      tenant_id: 'demo-tenant-id',
      name: 'Medium Dogs',
      min_weight_kg: 10,
      max_weight_kg: 25,
      daily_rate: 45,
      sort_order: 2,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'demo-bracket-3',
      tenant_id: 'demo-tenant-id',
      name: 'Large Dogs',
      min_weight_kg: 25,
      max_weight_kg: null,
      daily_rate: 55,
      sort_order: 3,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]
}

export async function createPricingBracket(input: unknown) {
  // For demo purposes, simulate successful creation
  console.log('Demo: Pricing bracket created', input)

  revalidatePath('/app/settings')
  return { success: true }
}

export async function updatePricingBracket(id: string, input: unknown) {
  // For demo purposes, simulate successful update
  console.log('Demo: Pricing bracket updated', id, input)

  revalidatePath('/app/settings')
  return { success: true }
}

export async function deletePricingBracket(id: string) {
  // For demo purposes, simulate successful deletion
  console.log('Demo: Pricing bracket deleted', id)

  revalidatePath('/app/settings')
  return { success: true }
}

// Addons
export async function getAddons() {
  // Return demo addon data
  return [
    {
      id: 'demo-addon-1',
      tenant_id: 'demo-tenant-id',
      name: 'Grooming Package',
      description: 'Full grooming service including bath, brush, and nail trim',
      price: 25,
      addon_type: 'flat' as const,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'demo-addon-2',
      tenant_id: 'demo-tenant-id',
      name: 'Pickup Service',
      description: 'Door-to-door pickup and delivery',
      price: 15,
      addon_type: 'flat' as const,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]
}

export async function createAddon(input: unknown) {
  const ctx = await getTenantContext()
  if (!ctx || (!['admin', 'manager', 'employee'].includes(ctx.profile.role))) {
    return { error: 'Unauthorized' }
  }

  const validation = addonSchema.safeParse(input)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const data = validation.data
  const supabase = await createClient()

  const { error } = await supabase
    .from('addons')
    .insert({
      tenant_id: ctx.tenantId,
      name: data.name,
      description: data.description || null,
      price: data.price,
      addon_type: data.addonType,
    })

  if (error) return { error: error.message }

  revalidatePath('/app/settings')
  return { success: true }
}

export async function updateAddon(id: string, input: unknown) {
  const ctx = await getTenantContext()
  if (!ctx || (!['admin', 'manager', 'employee'].includes(ctx.profile.role))) {
    return { error: 'Unauthorized' }
  }

  const validation = addonSchema.safeParse(input)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const data = validation.data
  const supabase = await createClient()

  const { error } = await supabase
    .from('addons')
    .update({
      name: data.name,
      description: data.description || null,
      price: data.price,
      addon_type: data.addonType,
    })
    .eq('id', id)
    .eq('tenant_id', ctx.tenantId)

  if (error) return { error: error.message }

  revalidatePath('/app/settings')
  return { success: true }
}

export async function deleteAddon(id: string) {
  const ctx = await getTenantContext()
  if (!ctx || (!['admin', 'manager', 'employee'].includes(ctx.profile.role))) {
    return { error: 'Unauthorized' }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('addons')
    .update({ is_active: false })
    .eq('id', id)
    .eq('tenant_id', ctx.tenantId)

  if (error) return { error: error.message }

  revalidatePath('/app/settings')
  return { success: true }
}

// Availability Blocks
export async function getAvailabilityBlocks() {
  const ctx = await getTenantContext()
  if (!ctx) return []

  const supabase = await createClient()

  const { data } = await supabase
    .from('availability_blocks')
    .select(`
      *,
      kennel:kennels(name)
    `)
    .eq('tenant_id', ctx.tenantId)
    .order('start_date')

  return data || []
}

export async function createAvailabilityBlock(input: unknown) {
  const ctx = await getTenantContext()
  if (!ctx) return { error: 'Unauthorized' }

  const validation = availabilityBlockSchema.safeParse(input)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const data = validation.data
  const supabase = await createClient()

  const { error } = await supabase
    .from('availability_blocks')
    .insert({
      tenant_id: ctx.tenantId,
      kennel_id: data.kennelId ?? null,
      start_date: data.startDate,
      end_date: data.endDate,
      reason: data.reason || null,
      created_by: ctx.profile.id,
    })

  if (error) return { error: error.message }

  revalidatePath('/app')
  revalidatePath('/app/calendar')
  return { success: true }
}

export async function deleteAvailabilityBlock(id: string) {
  const ctx = await getTenantContext()
  if (!ctx) return { error: 'Unauthorized' }

  const supabase = await createClient()

  const { error } = await supabase
    .from('availability_blocks')
    .delete()
    .eq('id', id)
    .eq('tenant_id', ctx.tenantId)

  if (error) return { error: error.message }

  revalidatePath('/app')
  revalidatePath('/app/calendar')
  return { success: true }
}

// Tenant Settings
export async function getTenantSettings() {
  // Return demo data for Elite Pet Hotel
  return {
    id: 'demo-tenant-id',
    slug: 'elite-pet-hotel',
    name: 'Elite Pet Hotel',
    logo_url: null,
    primary_color: '#3B82F6',
    secondary_color: '#1E40AF',
    address: '123 Pet Street',
    city: 'Pet City',
    state: 'CA',
    country: 'US',
    postal_code: '90210',
    timezone: 'America/Los_Angeles',
    phone: '+1 (555) 123-4567',
    email: 'info@elitepethotel.com',
    website: 'https://elitepethotel.com',
    description: 'Luxury pet boarding and daycare services',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

export async function updateTenantSettings(input: unknown) {
  // For demo purposes, simulate successful update
  console.log('Demo: Tenant settings updated', input)

  revalidatePath('/app/settings')
  return { success: true }
}

// Dashboard Stats
export async function getDashboardStats() {
  const ctx = await getTenantContext()
  if (!ctx) return null

  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  const [bookingsResult, pendingResult, checkedInResult, kennelsResult] = await Promise.all([
    supabase
      .from('bookings')
      .select('id', { count: 'exact' })
      .eq('tenant_id', ctx.tenantId)
      .gte('created_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
    supabase
      .from('bookings')
      .select('id', { count: 'exact' })
      .eq('tenant_id', ctx.tenantId)
      .eq('status', 'pending'),
    supabase
      .from('bookings')
      .select('id', { count: 'exact' })
      .eq('tenant_id', ctx.tenantId)
      .eq('status', 'checked_in'),
    supabase
      .from('kennels')
      .select('id', { count: 'exact' })
      .eq('tenant_id', ctx.tenantId)
      .eq('is_active', true),
  ])

  const [checkInsResult, checkOutsResult] = await Promise.all([
    supabase
      .from('bookings')
      .select('*')
      .eq('tenant_id', ctx.tenantId)
      .eq('check_in_date', today)
      .neq('status', 'cancelled'),
    supabase
      .from('bookings')
      .select('*')
      .eq('tenant_id', ctx.tenantId)
      .eq('check_out_date', today)
      .neq('status', 'cancelled'),
  ])

  return {
    totalBookingsThisMonth: bookingsResult.count || 0,
    pendingBookings: pendingResult.count || 0,
    currentlyCheckedIn: checkedInResult.count || 0,
    totalKennels: kennelsResult.count || 0,
    todayCheckIns: checkInsResult.data?.length || 0,
    todayCheckOuts: checkOutsResult.data?.length || 0,
  }
}

// ============================================
// HOTEL SETTINGS MANAGEMENT
// ============================================

export async function getHotelSettings(): Promise<HotelSettings | null> {
  // Return demo hotel settings
  return {
    id: 'demo-settings-id',
    tenant_id: 'demo-tenant-id',
    pricing_model: 'weight_based',
    enable_vaccination_field: true,
    enable_special_needs: true,
    enable_feeding_instructions: true,
    enable_medications: true,
    enable_vet_info: true,
    enable_microchip: true,
    enable_weight_management: true,
    enable_breed_tracking: true,
    enable_color_field: true,
    enable_pickup_service: true,
    enable_dropoff_service: true,
    enable_grooming: true,
    enable_training: true,
    enable_daycare: true,
    max_dogs_allowed: null,
    allow_overbooking: false,
    require_vaccination: false,
    require_weight: true,
    allow_past_checkin: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

export async function updateHotelSettings(updates: HotelSettingsUpdate): Promise<{ success: boolean; error?: string }> {
  // For demo purposes, simulate successful update
  console.log('Demo: Hotel settings updated', updates)

  revalidatePath('/app/settings')
  return { success: true }
}

export async function createHotelSettings(settings: HotelSettingsInsert): Promise<{ success: boolean; error?: string }> {
  const ctx = await getTenantContext()
  if (!ctx) return { success: false, error: 'Unauthorized' }

  // Check if user has manager or higher permissions
  if (!['admin', 'manager'].includes(ctx.profile.role)) {
    return { success: false, error: 'Insufficient permissions' }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('hotel_settings')
    .insert({
      ...settings,
      tenant_id: ctx.tenantId
    })

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath('/app/settings')
  return { success: true }
}
