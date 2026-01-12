'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { z } from 'zod'

const createHotelSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().default('Vietnam'),
  postal_code: z.string().optional(),
  timezone: z.string().default('Asia/Ho_Chi_Minh'),
})

const createStaffSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  role: z.enum(['admin', 'manager', 'employee']).default('employee'),
})

export async function isSuperAdmin(): Promise<boolean> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return false

  // Only allow specific lead dev user ID
  const LEAD_DEV_USER_ID = 'f120a34f-5e6e-46c2-9ae1-ea9b0c59745d'

  if (user.id !== LEAD_DEV_USER_ID) return false

  const { data } = await supabase
    .from('super_admins')
    .select('id')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single()

  return !!data
}

export async function createHotelWithStaff(
  hotelData: z.infer<typeof createHotelSchema>,
  staffData: z.infer<typeof createStaffSchema>
) {
  // Check if user is super admin
  const isAdmin = await isSuperAdmin()
  if (!isAdmin) {
    return { error: 'Unauthorized: Super admin access required' }
  }

  // Validate inputs
  const hotelValidation = createHotelSchema.safeParse(hotelData)
  if (!hotelValidation.success) {
    return { error: hotelValidation.error.issues[0].message }
  }

  const staffValidation = createStaffSchema.safeParse(staffData)
  if (!staffValidation.success) {
    return { error: staffValidation.error.issues[0].message }
  }

  const adminClient = createAdminClient()

  try {
    // 1. Create tenant
    const { data: tenant, error: tenantError } = await adminClient
      .from('tenants')
      .insert({
        name: hotelValidation.data.name,
        slug: hotelValidation.data.slug,
        email: hotelValidation.data.email,
        phone: hotelValidation.data.phone || null,
        address: hotelValidation.data.address || null,
        city: hotelValidation.data.city || null,
        state: hotelValidation.data.state || null,
        country: hotelValidation.data.country,
        postal_code: hotelValidation.data.postal_code || null,
        timezone: hotelValidation.data.timezone,
      } as any)
      .select()
      .single()

    if (tenantError || !tenant) {
      return { error: tenantError?.message || 'Failed to create hotel' }
    }

    // 2. Create auth user
    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email: staffValidation.data.email,
      password: staffValidation.data.password,
      email_confirm: true,
    })

    if (authError || !authData.user) {
      return { error: authError?.message || 'Failed to create staff account' }
    }

    // 3. Create staff profile
    const { error: staffError } = await adminClient
      .from('staff_profiles')
      .insert({
        user_id: authData.user.id,
        tenant_id: tenant.id,
        role: staffValidation.data.role,
        first_name: staffValidation.data.first_name,
        last_name: staffValidation.data.last_name,
      } as any)

    if (staffError) {
      return { error: staffError.message }
    }

    return { 
      success: true, 
      tenant: { id: tenant.id, slug: tenant.slug },
      staff: { email: staffValidation.data.email }
    }
  } catch (error: any) {
    return { error: error.message || 'An unexpected error occurred' }
  }
}

export async function getAllHotels() {
  const isAdmin = await isSuperAdmin()
  if (!isAdmin) {
    return { error: 'Unauthorized' }
  }

  const adminClient = createAdminClient()
  const { data, error } = await adminClient
    .from('tenants')
    .select('id, name, slug, email, phone, city, is_active, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    return { error: error.message }
  }

  return { hotels: data || [] }
}
