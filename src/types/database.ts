// Database types for SnoutCloud
// These should be generated via `supabase gen types typescript` in production

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type StaffRole = 'admin' | 'manager' | 'employee'
export type KennelSize = 'small' | 'medium' | 'large' | 'xlarge'
export type AddonType = 'flat' | 'per_day' | 'per_stay'
export type AdjustmentType = 'surcharge' | 'discount'
export type AdjustmentCalculation = 'percentage' | 'flat'
export type BookingStatus = 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled'
export type DogSex = 'male' | 'female'

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string
          slug: string
          name: string
          logo_url: string | null
          primary_color: string
          secondary_color: string
          address: string | null
          city: string | null
          state: string | null
          country: string
          postal_code: string | null
          timezone: string
          phone: string | null
          email: string | null
          website: string | null
          description: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          address?: string | null
          city?: string | null
          state?: string | null
          country?: string
          postal_code?: string | null
          timezone?: string
          phone?: string | null
          email?: string | null
          website?: string | null
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          address?: string | null
          city?: string | null
          state?: string | null
          country?: string
          postal_code?: string | null
          timezone?: string
          phone?: string | null
          email?: string | null
          website?: string | null
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      hotel_settings: {
        Row: {
          id: string
          tenant_id: string
          pricing_model: string
          enable_vaccination_field: boolean
          enable_special_needs: boolean
          enable_feeding_instructions: boolean
          enable_medications: boolean
          enable_vet_info: boolean
          enable_microchip: boolean
          enable_weight_management: boolean
          enable_breed_tracking: boolean
          enable_color_field: boolean
          enable_pickup_service: boolean
          enable_dropoff_service: boolean
          enable_grooming: boolean
          enable_training: boolean
          enable_daycare: boolean
          max_dogs_allowed: number | null
          allow_overbooking: boolean
          require_vaccination: boolean
          require_weight: boolean
          allow_past_checkin: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          pricing_model?: string
          enable_vaccination_field?: boolean
          enable_special_needs?: boolean
          enable_feeding_instructions?: boolean
          enable_medications?: boolean
          enable_vet_info?: boolean
          enable_microchip?: boolean
          enable_weight_management?: boolean
          enable_breed_tracking?: boolean
          enable_color_field?: boolean
          enable_pickup_service?: boolean
          enable_dropoff_service?: boolean
          enable_grooming?: boolean
          enable_training?: boolean
          enable_daycare?: boolean
          max_dogs_allowed?: number | null
          allow_overbooking?: boolean
          require_vaccination?: boolean
          require_weight?: boolean
          allow_past_checkin?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          pricing_model?: string
          enable_vaccination_field?: boolean
          enable_special_needs?: boolean
          enable_feeding_instructions?: boolean
          enable_medications?: boolean
          enable_vet_info?: boolean
          enable_microchip?: boolean
          enable_weight_management?: boolean
          enable_breed_tracking?: boolean
          enable_color_field?: boolean
          enable_pickup_service?: boolean
          enable_dropoff_service?: boolean
          enable_grooming?: boolean
          enable_training?: boolean
          enable_daycare?: boolean
          max_dogs_allowed?: number | null
          allow_overbooking?: boolean
          require_vaccination?: boolean
          require_weight?: boolean
          allow_past_checkin?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      staff_profiles: {
        Row: {
          id: string
          user_id: string
          tenant_id: string
          role: StaffRole
          first_name: string | null
          last_name: string | null
          phone: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tenant_id: string
          role?: StaffRole
          first_name?: string | null
          last_name?: string | null
          phone?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          tenant_id?: string
          role?: StaffRole
          first_name?: string | null
          last_name?: string | null
          phone?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      kennels: {
        Row: {
          id: string
          tenant_id: string
          name: string
          size: KennelSize
          max_weight_kg: number | null
          daily_rate: number | null
          description: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          size: KennelSize
          max_weight_kg?: number | null
          daily_rate?: number | null
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          size?: KennelSize
          max_weight_kg?: number | null
          daily_rate?: number | null
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      pricing_brackets: {
        Row: {
          id: string
          tenant_id: string
          name: string
          min_weight_kg: number
          max_weight_kg: number | null
          daily_rate: number
          sort_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          min_weight_kg: number
          max_weight_kg?: number | null
          daily_rate: number
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          min_weight_kg?: number
          max_weight_kg?: number | null
          daily_rate?: number
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      addons: {
        Row: {
          id: string
          tenant_id: string
          name: string
          description: string | null
          price: number
          addon_type: AddonType
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          description?: string | null
          price: number
          addon_type?: AddonType
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          description?: string | null
          price?: number
          addon_type?: AddonType
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      pricing_adjustments: {
        Row: {
          id: string
          tenant_id: string
          name: string
          description: string | null
          adjustment_type: AdjustmentType
          calculation: AdjustmentCalculation
          value: number
          min_stay_days: number | null
          start_date: string | null
          end_date: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          description?: string | null
          adjustment_type: AdjustmentType
          calculation?: AdjustmentCalculation
          value: number
          min_stay_days?: number | null
          start_date?: string | null
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          description?: string | null
          adjustment_type?: AdjustmentType
          calculation?: AdjustmentCalculation
          value?: number
          min_stay_days?: number | null
          start_date?: string | null
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      owners: {
        Row: {
          id: string
          tenant_id: string
          user_id: string | null
          first_name: string
          last_name: string
          email: string
          phone: string | null
          address: string | null
          city: string | null
          state: string | null
          postal_code: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          user_id?: string | null
          first_name: string
          last_name: string
          email: string
          phone?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          postal_code?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          user_id?: string | null
          first_name?: string
          last_name?: string
          email?: string
          phone?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          postal_code?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      dogs: {
        Row: {
          id: string
          tenant_id: string
          owner_id: string
          name: string
          breed: string | null
          sex: DogSex | null
          date_of_birth: string | null
          weight_kg: number | null
          color: string | null
          microchip_id: string | null
          is_neutered: boolean | null
          vaccinations_up_to_date: boolean
          vaccination_expiry: string | null
          special_needs: string | null
          feeding_instructions: string | null
          medications: string | null
          vet_name: string | null
          vet_phone: string | null
          photo_url: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          owner_id: string
          name: string
          breed?: string | null
          sex?: DogSex | null
          date_of_birth?: string | null
          weight_kg?: number | null
          color?: string | null
          microchip_id?: string | null
          is_neutered?: boolean | null
          vaccinations_up_to_date?: boolean
          vaccination_expiry?: string | null
          special_needs?: string | null
          feeding_instructions?: string | null
          medications?: string | null
          vet_name?: string | null
          vet_phone?: string | null
          photo_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          owner_id?: string
          name?: string
          breed?: string | null
          sex?: DogSex | null
          date_of_birth?: string | null
          weight_kg?: number | null
          color?: string | null
          microchip_id?: string | null
          is_neutered?: boolean | null
          vaccinations_up_to_date?: boolean
          vaccination_expiry?: string | null
          special_needs?: string | null
          feeding_instructions?: string | null
          medications?: string | null
          vet_name?: string | null
          vet_phone?: string | null
          photo_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          tenant_id: string
          owner_id: string
          dog_id: string
          kennel_id: string | null
          check_in_date: string
          check_out_date: string
          status: BookingStatus
          base_daily_rate: number
          total_base_price: number
          total_addons_price: number
          total_adjustments: number
          total_price: number
          notes: string | null
          internal_notes: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          owner_id: string
          dog_id: string
          kennel_id?: string | null
          check_in_date: string
          check_out_date: string
          status?: BookingStatus
          base_daily_rate: number
          total_base_price: number
          total_addons_price?: number
          total_adjustments?: number
          total_price: number
          notes?: string | null
          internal_notes?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          owner_id?: string
          dog_id?: string
          kennel_id?: string | null
          check_in_date?: string
          check_out_date?: string
          status?: BookingStatus
          base_daily_rate?: number
          total_base_price?: number
          total_addons_price?: number
          total_adjustments?: number
          total_price?: number
          notes?: string | null
          internal_notes?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      booking_addons: {
        Row: {
          id: string
          booking_id: string
          addon_id: string
          quantity: number
          unit_price: number
          total_price: number
          created_at: string
        }
        Insert: {
          id?: string
          booking_id: string
          addon_id: string
          quantity?: number
          unit_price: number
          total_price: number
          created_at?: string
        }
        Update: {
          id?: string
          booking_id?: string
          addon_id?: string
          quantity?: number
          unit_price?: number
          total_price?: number
          created_at?: string
        }
      }
      booking_adjustments: {
        Row: {
          id: string
          booking_id: string
          adjustment_id: string | null
          name: string
          adjustment_type: AdjustmentType
          amount: number
          created_at: string
        }
        Insert: {
          id?: string
          booking_id: string
          adjustment_id?: string | null
          name: string
          adjustment_type: AdjustmentType
          amount: number
          created_at?: string
        }
        Update: {
          id?: string
          booking_id?: string
          adjustment_id?: string | null
          name?: string
          adjustment_type?: AdjustmentType
          amount?: number
          created_at?: string
        }
      }
      availability_blocks: {
        Row: {
          id: string
          tenant_id: string
          kennel_id: string | null
          start_date: string
          end_date: string
          reason: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          kennel_id?: string | null
          start_date: string
          end_date: string
          reason?: string | null
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          kennel_id?: string | null
          start_date?: string
          end_date?: string
          reason?: string | null
          created_by?: string | null
          created_at?: string
        }
      }
      audit_log: {
        Row: {
          id: string
          tenant_id: string | null
          user_id: string | null
          action: string
          table_name: string | null
          record_id: string | null
          old_data: Json | null
          new_data: Json | null
          ip_address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id?: string | null
          user_id?: string | null
          action: string
          table_name?: string | null
          record_id?: string | null
          old_data?: Json | null
          new_data?: Json | null
          ip_address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string | null
          user_id?: string | null
          action?: string
          table_name?: string | null
          record_id?: string | null
          old_data?: Json | null
          new_data?: Json | null
          ip_address?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_tenant_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      has_tenant_role: {
        Args: {
          tenant: string
          required_role: StaffRole
        }
        Returns: boolean
      }
      belongs_to_tenant: {
        Args: {
          tenant: string
        }
        Returns: boolean
      }
    }
    Enums: {
      staff_role: StaffRole
      kennel_size: KennelSize
      addon_type: AddonType
      adjustment_type: AdjustmentType
      adjustment_calculation: AdjustmentCalculation
      booking_status: BookingStatus
      dog_sex: DogSex
    }
  }
}

// Convenience types
export type Tenant = Database['public']['Tables']['tenants']['Row']
export type TenantInsert = Database['public']['Tables']['tenants']['Insert']
export type TenantUpdate = Database['public']['Tables']['tenants']['Update']

export type StaffProfile = Database['public']['Tables']['staff_profiles']['Row']
export type StaffProfileInsert = Database['public']['Tables']['staff_profiles']['Insert']

export type Kennel = Database['public']['Tables']['kennels']['Row']
export type KennelInsert = Database['public']['Tables']['kennels']['Insert']

export type PricingBracket = Database['public']['Tables']['pricing_brackets']['Row']
export type PricingBracketInsert = Database['public']['Tables']['pricing_brackets']['Insert']

export type Addon = Database['public']['Tables']['addons']['Row']
export type AddonInsert = Database['public']['Tables']['addons']['Insert']

export type PricingAdjustment = Database['public']['Tables']['pricing_adjustments']['Row']
export type PricingAdjustmentInsert = Database['public']['Tables']['pricing_adjustments']['Insert']

export type Owner = Database['public']['Tables']['owners']['Row']
export type OwnerInsert = Database['public']['Tables']['owners']['Insert']

export type Dog = Database['public']['Tables']['dogs']['Row']
export type DogInsert = Database['public']['Tables']['dogs']['Insert']

export type Booking = Database['public']['Tables']['bookings']['Row']
export type BookingInsert = Database['public']['Tables']['bookings']['Insert']
export type BookingUpdate = Database['public']['Tables']['bookings']['Update']

export type BookingAddon = Database['public']['Tables']['booking_addons']['Row']
export type BookingAddonInsert = Database['public']['Tables']['booking_addons']['Insert']

export type BookingAdjustment = Database['public']['Tables']['booking_adjustments']['Row']
export type AvailabilityBlock = Database['public']['Tables']['availability_blocks']['Row']
export type HotelSettings = Database['public']['Tables']['hotel_settings']['Row']
export type HotelSettingsInsert = Database['public']['Tables']['hotel_settings']['Insert']
export type HotelSettingsUpdate = Database['public']['Tables']['hotel_settings']['Update']
