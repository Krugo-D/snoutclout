'use server'

import { createClient } from '@/lib/supabase/server'
import { ownerSchema, dogSchema } from '@/lib/validations'
import { getStaffProfile, type StaffProfileWithTenant } from './auth'
import { revalidatePath } from 'next/cache'

// Helper to get tenant context
async function getTenantContext(): Promise<{ profile: StaffProfileWithTenant; tenantId: string } | null> {
  const profile = await getStaffProfile()
  if (!profile) return null
  return { profile, tenantId: profile.tenant_id }
}

export async function getOwners(search?: string) {
  const ctx = await getTenantContext()
  if (!ctx) return []

  const supabase = await createClient()

  let query = supabase
    .from('owners')
    .select(`
      *,
      dogs(*)
    `)
    .eq('tenant_id', ctx.tenantId)
    .order('last_name')

  if (search) {
    query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`)
  }

  const { data } = await query
  return data || []
}

export async function getOwnerById(id: string) {
  const ctx = await getTenantContext()
  if (!ctx) return null

  const supabase = await createClient()

  const { data } = await supabase
    .from('owners')
    .select(`
      *,
      dogs(*),
      bookings(*, dog:dogs(*))
    `)
    .eq('id', id)
    .eq('tenant_id', ctx.tenantId)
    .single()

  return data
}

export async function createOwner(input: unknown) {
  const ctx = await getTenantContext()
  if (!ctx) return { error: 'Unauthorized' }

  const validation = ownerSchema.safeParse(input)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const data = validation.data
  const supabase = await createClient()

  const { data: owner, error } = await supabase
    .from('owners')
    .insert({
      tenant_id: ctx.tenantId,
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      phone: data.phone || null,
      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      postal_code: data.postalCode || null,
      emergency_contact_name: data.emergencyContactName || null,
      emergency_contact_phone: data.emergencyContactPhone || null,
      notes: data.notes || null,
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/app/customers')
  return { success: true, ownerId: owner?.id }
}

export async function updateOwner(id: string, input: unknown) {
  const ctx = await getTenantContext()
  if (!ctx) return { error: 'Unauthorized' }

  const validation = ownerSchema.safeParse(input)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const data = validation.data
  const supabase = await createClient()

  const { error } = await supabase
    .from('owners')
    .update({
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      phone: data.phone || null,
      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      postal_code: data.postalCode || null,
      emergency_contact_name: data.emergencyContactName || null,
      emergency_contact_phone: data.emergencyContactPhone || null,
      notes: data.notes || null,
    })
    .eq('id', id)
    .eq('tenant_id', ctx.tenantId)

  if (error) return { error: error.message }

  revalidatePath('/app/customers')
  return { success: true }
}

export async function getDogs(ownerId?: string) {
  const ctx = await getTenantContext()
  if (!ctx) return []

  const supabase = await createClient()

  let query = supabase
    .from('dogs')
    .select(`
      *,
      owner:owners(first_name, last_name, email)
    `)
    .eq('tenant_id', ctx.tenantId)
    .eq('is_active', true)
    .order('name')

  if (ownerId) {
    query = query.eq('owner_id', ownerId)
  }

  const { data } = await query
  return data || []
}

export async function createDog(input: unknown) {
  const ctx = await getTenantContext()
  if (!ctx) return { error: 'Unauthorized' }

  const validation = dogSchema.safeParse(input)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const data = validation.data
  const supabase = await createClient()

  const { data: dog, error } = await supabase
    .from('dogs')
    .insert({
      tenant_id: ctx.tenantId,
      owner_id: data.ownerId,
      name: data.name,
      breed: data.breed || null,
      sex: data.sex || null,
      date_of_birth: data.dateOfBirth || null,
      weight_kg: data.weightKg ?? null,
      color: data.color || null,
      microchip_id: data.microchipId || null,
      is_neutered: data.isNeutered ?? null,
      vaccinations_up_to_date: data.vaccinationsUpToDate,
      vaccination_expiry: data.vaccinationExpiry || null,
      special_needs: data.specialNeeds || null,
      feeding_instructions: data.feedingInstructions || null,
      medications: data.medications || null,
      vet_name: data.vetName || null,
      vet_phone: data.vetPhone || null,
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/app/customers')
  return { success: true, dogId: dog?.id }
}

export async function updateDog(id: string, input: unknown) {
  const ctx = await getTenantContext()
  if (!ctx) return { error: 'Unauthorized' }

  const validation = dogSchema.safeParse(input)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const data = validation.data
  const supabase = await createClient()

  const { error } = await supabase
    .from('dogs')
    .update({
      owner_id: data.ownerId,
      name: data.name,
      breed: data.breed || null,
      sex: data.sex || null,
      date_of_birth: data.dateOfBirth || null,
      weight_kg: data.weightKg ?? null,
      color: data.color || null,
      microchip_id: data.microchipId || null,
      is_neutered: data.isNeutered ?? null,
      vaccinations_up_to_date: data.vaccinationsUpToDate,
      vaccination_expiry: data.vaccinationExpiry || null,
      special_needs: data.specialNeeds || null,
      feeding_instructions: data.feedingInstructions || null,
      medications: data.medications || null,
      vet_name: data.vetName || null,
      vet_phone: data.vetPhone || null,
    })
    .eq('id', id)
    .eq('tenant_id', ctx.tenantId)

  if (error) return { error: error.message }

  revalidatePath('/app/customers')
  return { success: true }
}

export async function deleteDog(id: string) {
  const ctx = await getTenantContext()
  if (!ctx || (!['admin', 'manager', 'employee'].includes(ctx.profile.role))) {
    return { error: 'Unauthorized' }
  }

  const supabase = await createClient()

  // Soft delete
  const { error } = await supabase
    .from('dogs')
    .update({ is_active: false })
    .eq('id', id)
    .eq('tenant_id', ctx.tenantId)

  if (error) return { error: error.message }

  revalidatePath('/app/customers')
  return { success: true }
}
