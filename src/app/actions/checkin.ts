'use server'

import { createClient } from '@/lib/supabase/server'
import { getStaffProfile } from './auth'

export async function getTodayOverview() {
  // Return demo data for today
  const today = new Date().toISOString().split('T')[0]

  return {
    arrivals: [
      {
        id: 'demo-booking-1',
        tenant_id: 'demo-tenant-id',
        owner_id: 'demo-owner-1',
        dog_id: 'demo-dog-1',
        check_in_date: today,
        check_out_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'confirmed',
        base_daily_rate: 35,
        total_base_price: 105,
        total_addons_price: 0,
        total_adjustments: 0,
        total_price: 105,
        notes: null,
        internal_notes: null,
        created_by: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        pricing_bracket_id: 'demo-bracket-1', // Pre-selected weight category
        kennel_id: 'demo-kennel-1', // Pre-selected kennel
        dog: {
          name: 'Max',
          breed: 'Golden Retriever',
          weight_kg: 8,
          photo_url: null,
        },
        owner: {
          first_name: 'John',
          last_name: 'Smith',
          phone: '+1 (555) 123-4567',
        },
      },
    ],
    departures: [],
    checkedIn: [
      {
        id: 'demo-booking-2',
        tenant_id: 'demo-tenant-id',
        owner_id: 'demo-owner-2',
        dog_id: 'demo-dog-2',
        kennel_id: 'demo-kennel-2',
        check_in_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        check_out_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'checked_in',
        base_daily_rate: 45,
        total_base_price: 135,
        total_addons_price: 25,
        total_adjustments: 0,
        total_price: 160,
        notes: null,
        internal_notes: null,
        created_by: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        dog: {
          name: 'Bella',
          breed: 'Labrador',
          weight_kg: 15,
          photo_url: null,
          special_needs: 'Needs medication twice daily',
          feeding_instructions: '2 cups dry food morning and evening',
          medications: 'Heartworm prevention',
        },
        owner: {
          first_name: 'Sarah',
          last_name: 'Johnson',
          phone: '+1 (555) 987-6543',
        },
        kennel: {
          name: 'Suite B',
          size: 'medium',
        },
      },
    ],
  }
}

export async function checkInDog(bookingId: string, pricingBracketId: string, kennelId: string) {
  // For demo purposes, simulate check-in success
  // In a real app, this would update the database

  // Simulate some processing time
  await new Promise(resolve => setTimeout(resolve, 500))

  // Return mock successful check-in data
  return {
    booking: {
      id: bookingId,
      tenant_id: 'demo-tenant-id',
      owner_id: 'demo-owner-1',
      dog_id: 'demo-dog-1',
      kennel_id: kennelId,
      pricing_bracket_id: pricingBracketId,
      check_in_date: new Date().toISOString().split('T')[0],
      check_out_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'checked_in',
      base_daily_rate: 35,
      total_base_price: 105,
      total_addons_price: 0,
      total_adjustments: 0,
      total_price: 105,
      notes: null,
      internal_notes: null,
      created_by: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      dog: {
        name: 'Max',
        breed: 'Golden Retriever',
        weight_kg: 8,
      },
      owner: {
        first_name: 'John',
        last_name: 'Smith',
        phone: '+1 (555) 123-4567',
      },
      kennel: {
        name: kennelId === 'demo-kennel-1' ? 'Suite A' : kennelId === 'demo-kennel-2' ? 'Suite B' : 'Suite C',
        size: kennelId === 'demo-kennel-1' ? 'small' : kennelId === 'demo-kennel-2' ? 'medium' : 'large',
      },
      pricing_bracket: {
        name: pricingBracketId === 'demo-bracket-1' ? 'Small Dogs' : pricingBracketId === 'demo-bracket-2' ? 'Medium Dogs' : 'Large Dogs',
        daily_rate: pricingBracketId === 'demo-bracket-1' ? 35 : pricingBracketId === 'demo-bracket-2' ? 45 : 55,
      },
    }
  }
}

export async function checkOutDog(bookingId: string) {
  const profile = await getStaffProfile()
  if (!profile) {
    return { error: 'Unauthorized' }
  }

  const supabase = await createClient()
  const { data: booking, error } = await supabase
    .from('bookings')
    .update({ status: 'checked_out' })
    .eq('id', bookingId)
    .eq('tenant_id', profile.tenant_id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  return { booking }
}
