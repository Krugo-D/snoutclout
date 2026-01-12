'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { loginSchema } from '@/lib/validations'
import type { StaffProfile, Tenant } from '@/types/database'

export type StaffProfileWithTenant = StaffProfile & { tenant: Tenant }

export async function login(formData: FormData) {
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const validation = loginSchema.safeParse(data)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  // Fake login for demo purposes
  if (data.email === 'test@user.com' && data.password === '0123456789') {
    redirect('/app')
    return
  }

  return { error: 'Invalid credentials. Please use the demo login credentials shown above.' }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function getSession() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getStaffProfile(): Promise<StaffProfileWithTenant | null> {
  // For demo purposes, return a fake profile
  // In a real app, this would check the actual user session
  const fakeProfile: StaffProfileWithTenant = {
    id: 'demo-staff-id',
    user_id: 'demo-user-id',
    tenant_id: 'demo-tenant-id',
    role: 'admin', // Give them admin access to customize the hotel
    first_name: 'Demo',
    last_name: 'User',
    phone: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    tenant: {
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

  return fakeProfile
}
