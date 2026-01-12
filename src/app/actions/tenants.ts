'use server'

import { createClient } from '@/lib/supabase/server'
import type { Tenant } from '@/types/database'

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  // For demo purposes, return Elite Pet Hotel data
  if (slug === 'elite-pet-hotel') {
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

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tenants')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (error) return null
  return data
}

export async function getTenantPricing(tenantId: string) {
  // For demo purposes, return Elite Pet Hotel pricing data
  if (tenantId === 'demo-tenant-id') {
    return {
      brackets: [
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
      ],
      addons: [
        {
          id: 'demo-addon-1',
          tenant_id: 'demo-tenant-id',
          name: 'Grooming Package',
          description: 'Full grooming service including bath, brush, and nail trim',
          price: 25,
          addon_type: 'flat',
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
          addon_type: 'flat',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ],
      adjustments: [],
    }
  }

  const supabase = await createClient()

  const [brackets, addons, adjustments] = await Promise.all([
    supabase
      .from('pricing_brackets')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('is_active', true)
      .order('sort_order'),
    supabase
      .from('addons')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('is_active', true),
    supabase
      .from('pricing_adjustments')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('is_active', true),
  ])

  return {
    brackets: brackets.data || [],
    addons: addons.data || [],
    adjustments: adjustments.data || [],
  }
}

export async function getTenantKennels(tenantId: string) {
  // For demo purposes, return Elite Pet Hotel kennel data
  if (tenantId === 'demo-tenant-id') {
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

  const supabase = await createClient()

  const { data } = await supabase
    .from('kennels')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('name')

  return data || []
}

export async function getTenantAvailability(tenantId: string, startDate: string, endDate: string) {
  const supabase = await createClient()

  const [kennels, bookings, blocks] = await Promise.all([
    supabase
      .from('kennels')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('is_active', true),
    supabase
      .from('bookings')
      .select('*')
      .eq('tenant_id', tenantId)
      .neq('status', 'cancelled')
      .gte('check_out_date', startDate)
      .lte('check_in_date', endDate),
    supabase
      .from('availability_blocks')
      .select('*')
      .eq('tenant_id', tenantId)
      .gte('end_date', startDate)
      .lte('start_date', endDate),
  ])

  return {
    kennels: kennels.data || [],
    bookings: bookings.data || [],
    blocks: blocks.data || [],
  }
}
