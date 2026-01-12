'use client'

import { useState } from 'react'
import { createPublicBookingRequest } from '@/app/actions/bookings'
import type { Tenant, PricingBracket, Addon, PricingAdjustment, HotelSettings } from '@/types/database'
import { useErrorHandler } from '@/hooks/useErrorHandler'
import { BookingFlow } from '@/components/booking-flow/BookingFlow'

interface BookingWidgetProps {
  tenant: Tenant
  brackets: PricingBracket[]
  addons: Addon[]
  adjustments: PricingAdjustment[]
  hotelSettings?: HotelSettings | null
}

export function BookingWidget({ tenant, brackets, addons, adjustments, hotelSettings }: BookingWidgetProps) {
  const { handleError, handleSuccess } = useErrorHandler()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleBookingSubmit = async (data: any) => {
    const selectedAddonsList = Object.entries(data.selectedAddons || {})
      .filter(([, selected]) => selected)
      .map(([addonId]) => ({ addonId, quantity: 1 }))

    // For customer mode, split the full name into first and last name
    const nameParts = (data.ownerName || '').trim().split(' ')
    const ownerFirstName = nameParts[0] || ''
    const ownerLastName = nameParts.slice(1).join(' ') || ''

    const result = await createPublicBookingRequest({
      tenantId: tenant.id,
      checkInDate: data.checkInDate,
      checkOutDate: data.checkOutDate,
      ownerFirstName: data.ownerFirstName || ownerFirstName,
      ownerLastName: data.ownerLastName || ownerLastName,
      ownerEmail: data.ownerEmail,
      ownerPhone: data.ownerPhone || '',
      dogName: data.dogName,
      dogBreed: data.dogBreed || '',
      dogWeightKg: data.dogWeight || 0,
      dogSex: data.dogSex,
      dogIsNeutered: false, // Not collected in customer flow
      dogSpecialNeeds: data.dogSpecialNeeds || '',
      feedingInstructions: '', // Combined into special needs
      medications: '', // Combined into special needs
      vetName: '', // Not collected in customer flow
      vetPhone: '', // Not collected in customer flow
      microchipId: '', // Not collected in customer flow
      color: data.color || '',
      selectedAddons: selectedAddonsList,
      notes: data.notes || '',
    })

    if (result.success) {
      handleSuccess('Booking request submitted successfully! We\'ll contact you soon.')
      return { success: true }
    } else {
      return { success: false, error: result.error || 'Failed to submit booking request' }
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Book Your Stay</h2>
        <p className="text-blue-100">
          Fill out the form below to request a booking. We&apos;ll confirm availability and get back to you shortly.
        </p>
      </div>

      <div className="p-6">
        <BookingFlow
          mode="customer"
          tenantId={tenant.id}
          hotelSettings={hotelSettings}
          addons={addons}
          onSubmit={handleBookingSubmit}
        />
      </div>
    </div>
  )
}