'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { bookingRequestSchema, adminBookingSchema } from '@/lib/validations'
import { calculatePriceEstimate } from '@/lib/pricing'
import { calculateRangeAvailability } from '@/lib/availability'
import { getStaffProfile, type StaffProfileWithTenant } from './auth'
import { revalidatePath } from 'next/cache'

// Helper to get tenant context
async function getTenantContext(): Promise<{ profile: StaffProfileWithTenant; tenantId: string } | null> {
  const profile = await getStaffProfile()
  if (!profile) return null
  return { profile, tenantId: profile.tenant_id }
}

export async function createPublicBookingRequest(input: unknown) {
  const supabase = createAdminClient() // Using admin to bypass RLS for public submissions

  const validation = bookingRequestSchema.safeParse(input)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const data = validation.data

  // Get tenant pricing and availability
  const [pricingResult, availabilityResult] = await Promise.all([
    supabase
      .from('pricing_brackets')
      .select('*')
      .eq('tenant_id', data.tenantId)
      .eq('is_active', true),
    supabase
      .from('kennels')
      .select('*')
      .eq('tenant_id', data.tenantId)
      .eq('is_active', true),
  ])

  const brackets = pricingResult.data || []
  
  // Get addons and adjustments
  const [addonsResult, adjustmentsResult] = await Promise.all([
    supabase.from('addons').select('*').eq('tenant_id', data.tenantId).eq('is_active', true),
    supabase.from('pricing_adjustments').select('*').eq('tenant_id', data.tenantId).eq('is_active', true),
  ])

  const addons = addonsResult.data || []
  const adjustments = adjustmentsResult.data || []

  // Calculate price
  const estimate = calculatePriceEstimate(
    brackets,
    addons,
    adjustments,
    data.dogWeightKg,
    data.checkInDate,
    data.checkOutDate,
    data.selectedAddons
  )

  if (!estimate.bracket) {
    return { error: 'No pricing available for this weight class' }
  }

  // Check availability
  const kennels = availabilityResult.data || []
  const { data: bookings } = await supabase
    .from('bookings')
    .select('*')
    .eq('tenant_id', data.tenantId)
    .neq('status', 'cancelled')
    .gte('check_out_date', data.checkInDate)
    .lte('check_in_date', data.checkOutDate)

  const { data: blocks } = await supabase
    .from('availability_blocks')
    .select('*')
    .eq('tenant_id', data.tenantId)
    .gte('end_date', data.checkInDate)
    .lte('start_date', data.checkOutDate)

  const availability = calculateRangeAvailability(
    kennels,
    bookings || [],
    blocks || [],
    data.checkInDate,
    data.checkOutDate
  )

  if (!availability.isAvailable) {
    return { error: 'No availability for the selected dates' }
  }

  // Create or find owner
  const { data: existingOwner } = await supabase
    .from('owners')
    .select('id')
    .eq('tenant_id', data.tenantId)
    .eq('email', data.ownerEmail)
    .single()

  let ownerId: string

  if (existingOwner) {
    ownerId = existingOwner.id
  } else {
    const { data: newOwner, error: ownerError } = await supabase
      .from('owners')
      .insert({
        tenant_id: data.tenantId,
        first_name: data.ownerFirstName,
        last_name: data.ownerLastName,
        email: data.ownerEmail,
        phone: data.ownerPhone || null,
      })
      .select('id')
      .single()

    if (ownerError || !newOwner) {
      return { error: 'Failed to create owner record' }
    }
    ownerId = newOwner.id
  }

  // Create dog
  const { data: dog, error: dogError } = await supabase
    .from('dogs')
    .insert({
      tenant_id: data.tenantId,
      owner_id: ownerId,
      name: data.dogName,
      breed: data.dogBreed || null,
      weight_kg: data.dogWeightKg,
      sex: data.dogSex || null,
      is_neutered: data.dogIsNeutered ?? null,
      special_needs: data.dogSpecialNeeds || null,
      color: data.color || null,
    })
    .select('id')
    .single()

  if (dogError || !dog) {
    return { error: 'Failed to create dog record' }
  }

  // Create booking
  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .insert({
      tenant_id: data.tenantId,
      owner_id: ownerId,
      dog_id: dog.id,
      check_in_date: data.checkInDate,
      check_out_date: data.checkOutDate,
      status: 'pending',
      base_daily_rate: estimate.baseRate,
      total_base_price: estimate.basePrice,
      total_addons_price: estimate.totalAddons,
      total_adjustments: estimate.totalAdjustments,
      total_price: estimate.totalPrice,
      notes: data.notes || null,
    })
    .select('id')
    .single()

  if (bookingError || !booking) {
    return { error: 'Failed to create booking' }
  }

  // Add booking addons
  if (estimate.addons.length > 0) {
    const addonInserts = estimate.addons.map(a => ({
      booking_id: booking.id,
      addon_id: a.addon.id,
      quantity: a.quantity,
      unit_price: a.addon.price,
      total_price: a.price,
    }))

    await supabase.from('booking_addons').insert(addonInserts)
  }

  // Add booking adjustments
  if (estimate.adjustments.length > 0) {
    const adjustmentInserts = estimate.adjustments.map(a => ({
      booking_id: booking.id,
      adjustment_id: a.adjustment.id,
      name: a.adjustment.name,
      adjustment_type: a.adjustment.adjustment_type,
      amount: a.amount,
    }))

    await supabase.from('booking_adjustments').insert(adjustmentInserts)
  }

  return { success: true, bookingId: booking.id }
}

export async function getBookings(filters?: {
  status?: string
  startDate?: string
  endDate?: string
}) {
  const ctx = await getTenantContext()
  if (!ctx) return []

  const supabase = await createClient()

  let query = supabase
    .from('bookings')
    .select(`
      *,
      owner:owners(*),
      dog:dogs(*),
      kennel:kennels(*)
    `)
    .eq('tenant_id', ctx.tenantId)
    .order('check_in_date', { ascending: true })

  if (filters?.status && filters.status !== 'all') {
    query = query.eq('status', filters.status)
  }

  if (filters?.startDate) {
    query = query.gte('check_in_date', filters.startDate)
  }

  if (filters?.endDate) {
    query = query.lte('check_out_date', filters.endDate)
  }

  const { data } = await query
  return data || []
}

export async function getBookingById(id: string) {
  const ctx = await getTenantContext()
  if (!ctx) return null

  const supabase = await createClient()

  const { data } = await supabase
    .from('bookings')
    .select(`
      *,
      owner:owners(*),
      dog:dogs(*),
      kennel:kennels(*),
      booking_addons(*, addon:addons(*)),
      booking_adjustments(*)
    `)
    .eq('id', id)
    .eq('tenant_id', ctx.tenantId)
    .single()

  return data
}

export async function updateBookingStatus(bookingId: string, status: string) {
  const ctx = await getTenantContext()
  if (!ctx) return { error: 'Unauthorized' }

  const supabase = await createClient()

  const { error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', bookingId)
    .eq('tenant_id', ctx.tenantId)

  if (error) return { error: error.message }

  revalidatePath('/app')
  revalidatePath('/app/bookings')
  return { success: true }
}

export async function createAdminBookingWithDetails(input: {
  ownerName: string
  ownerPhone?: string
  ownerEmail?: string
  dogName: string
  dogBreed?: string
  dogWeight: number
  extraNotes?: string
  extraCost?: number
  kennelId?: string
  checkInDate: string
  checkOutDate: string
  status?: string
  notes?: string
  internalNotes?: string
  selectedAddons?: { addonId: string; quantity: number }[]
}) {

  // Validate dates
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateRegex.test(input.checkInDate) || !dateRegex.test(input.checkOutDate)) {
    return { error: 'Invalid date format. Please use YYYY-MM-DD format.' }
  }

  if (new Date(input.checkOutDate) <= new Date(input.checkInDate)) {
    return { error: 'Check-out date must be after check-in date' }
  }

  const ctx = await getTenantContext()
  if (!ctx) return { error: 'Unauthorized' }

  const supabase = await createClient()

  // Check if owner already exists by email (if provided)
  let ownerId: string
  if (input.ownerEmail) {
    const { data: existingOwner } = await supabase
      .from('owners')
      .select('id')
      .eq('tenant_id', ctx.tenantId)
      .eq('email', input.ownerEmail)
      .single()

    if (existingOwner) {
      ownerId = existingOwner.id
    } else {
      // Create new owner
      const { data: newOwner, error: ownerError } = await supabase
        .from('owners')
        .insert({
          tenant_id: ctx.tenantId,
          first_name: input.ownerName.split(' ')[0] || input.ownerName,
          last_name: input.ownerName.split(' ').slice(1).join(' ') || '',
          email: input.ownerEmail,
          phone: input.ownerPhone,
        })
        .select('id')
        .single()

      if (ownerError) return { error: `Failed to create owner: ${ownerError.message}` }
      ownerId = newOwner.id
    }
  } else {
    // Create owner without email (find by name or create new)
    const nameParts = input.ownerName.split(' ')
    const firstName = nameParts[0] || input.ownerName
    const lastName = nameParts.slice(1).join(' ') || ''

    const { data: existingOwner } = await supabase
      .from('owners')
      .select('id')
      .eq('tenant_id', ctx.tenantId)
      .eq('first_name', firstName)
      .eq('last_name', lastName)
      .single()

    if (existingOwner) {
      ownerId = existingOwner.id
    } else {
      const { data: newOwner, error: ownerError } = await supabase
        .from('owners')
        .insert({
          tenant_id: ctx.tenantId,
          first_name: firstName,
          last_name: lastName,
          phone: input.ownerPhone,
        })
        .select('id')
        .single()

      if (ownerError) return { error: `Failed to create owner: ${ownerError.message}` }
      ownerId = newOwner.id
    }
  }

  // Check if dog already exists for this owner
  const { data: existingDog } = await supabase
    .from('dogs')
    .select('id')
    .eq('tenant_id', ctx.tenantId)
    .eq('owner_id', ownerId)
    .eq('name', input.dogName)
    .single()

  let dogId: string
  if (existingDog) {
    dogId = existingDog.id
  } else {
    // Create new dog
    const { data: newDog, error: dogError } = await supabase
      .from('dogs')
      .insert({
        tenant_id: ctx.tenantId,
        owner_id: ownerId,
        name: input.dogName,
        breed: input.dogBreed,
        weight_kg: input.dogWeight,
      })
      .select('id')
      .single()

    if (dogError) return { error: `Failed to create dog: ${dogError.message}` }
    dogId = newDog.id
  }

  // Get pricing data
  const [bracketsResult, addonsResult, adjustmentsResult] = await Promise.all([
    supabase.from('pricing_brackets').select('*').eq('tenant_id', ctx.tenantId).eq('is_active', true),
    supabase.from('addons').select('*').eq('tenant_id', ctx.tenantId).eq('is_active', true),
    supabase.from('pricing_adjustments').select('*').eq('tenant_id', ctx.tenantId).eq('is_active', true),
  ])

  const estimate = calculatePriceEstimate(
    bracketsResult.data || [],
    addonsResult.data || [],
    adjustmentsResult.data || [],
    input.dogWeight,
    input.checkInDate,
    input.checkOutDate,
    input.selectedAddons || []
  )

  // Create booking
  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .insert({
      tenant_id: ctx.tenantId,
      owner_id: ownerId,
      dog_id: dogId,
      kennel_id: input.kennelId || null,
      check_in_date: input.checkInDate,
      check_out_date: input.checkOutDate,
      status: input.status || 'confirmed',
      base_daily_rate: estimate.baseRate,
      total_base_price: estimate.basePrice,
      total_addons_price: estimate.totalAddons,
      total_adjustments: estimate.adjustments,
      total_price: estimate.totalPrice + (input.extraCost || 0),
      notes: input.notes,
      internal_notes: input.internalNotes,
    })
    .select('id')
    .single()

  if (bookingError) return { error: `Failed to create booking: ${bookingError.message}` }

  // Add selected addons
  if (input.selectedAddons && input.selectedAddons.length > 0) {
    const addonInserts = input.selectedAddons.map(addon => ({
      booking_id: booking.id,
      addon_id: addon.addonId,
      quantity: addon.quantity,
      unit_price: addonsResult.data?.find(a => a.id === addon.addonId)?.price || 0,
      total_price: (addonsResult.data?.find(a => a.id === addon.addonId)?.price || 0) * addon.quantity,
    }))

    const { error: addonError } = await supabase
      .from('booking_addons')
      .insert(addonInserts)

    if (addonError) return { error: `Failed to add addons: ${addonError.message}` }
  }

  revalidatePath('/app/bookings')
  return { bookingId: booking.id }
}

export async function createAdminBooking(input: unknown) {
  const ctx = await getTenantContext()
  if (!ctx) return { error: 'Unauthorized' }

  const validation = adminBookingSchema.safeParse(input)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const data = validation.data
  const supabase = await createClient()

  // Get dog for pricing
  const { data: dog } = await supabase
    .from('dogs')
    .select('weight_kg')
    .eq('id', data.dogId)
    .single()

  if (!dog?.weight_kg) {
    return { error: 'Dog weight is required for pricing' }
  }

  // Get pricing data
  const [bracketsResult, addonsResult, adjustmentsResult] = await Promise.all([
    supabase.from('pricing_brackets').select('*').eq('tenant_id', ctx.tenantId).eq('is_active', true),
    supabase.from('addons').select('*').eq('tenant_id', ctx.tenantId).eq('is_active', true),
    supabase.from('pricing_adjustments').select('*').eq('tenant_id', ctx.tenantId).eq('is_active', true),
  ])

  const estimate = calculatePriceEstimate(
    bracketsResult.data || [],
    addonsResult.data || [],
    adjustmentsResult.data || [],
    dog.weight_kg,
    data.checkInDate,
    data.checkOutDate,
    data.selectedAddons
  )

  // Create booking
  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .insert({
      tenant_id: ctx.tenantId,
      owner_id: data.ownerId,
      dog_id: data.dogId,
      kennel_id: data.kennelId || null,
      check_in_date: data.checkInDate,
      check_out_date: data.checkOutDate,
      status: data.status,
      base_daily_rate: estimate.baseRate,
      total_base_price: estimate.basePrice,
      total_addons_price: estimate.totalAddons,
      total_adjustments: estimate.totalAdjustments,
      total_price: estimate.totalPrice,
      notes: data.notes || null,
      internal_notes: data.internalNotes || null,
      created_by: ctx.profile.id,
    })
    .select('id')
    .single()

  if (bookingError) return { error: bookingError.message }

  // Add booking addons
  if (estimate.addons.length > 0 && booking) {
    const addonInserts = estimate.addons.map(a => ({
      booking_id: booking.id,
      addon_id: a.addon.id,
      quantity: a.quantity,
      unit_price: a.addon.price,
      total_price: a.price,
    }))

    await supabase.from('booking_addons').insert(addonInserts)
  }

  revalidatePath('/app')
  revalidatePath('/app/bookings')
  return { success: true, bookingId: booking?.id }
}

export async function deleteBooking(bookingId: string) {
  const ctx = await getTenantContext()
  if (!ctx || (!['admin', 'manager', 'employee'].includes(ctx.profile.role))) {
    return { error: 'Unauthorized' }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId)
    .eq('tenant_id', ctx.tenantId)

  if (error) return { error: error.message }

  revalidatePath('/app')
  revalidatePath('/app/bookings')
  return { success: true }
}
