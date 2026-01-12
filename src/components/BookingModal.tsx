'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { BookingFlow } from '@/components/booking-flow/BookingFlow'
import { createPublicBookingRequest } from '@/app/actions/bookings'
import type { Tenant, PricingBracket, Addon, PricingAdjustment, HotelSettings } from '@/types/database'

interface BookingModalProps {
  tenant: Tenant
  brackets: PricingBracket[]
  addons: Addon[]
  adjustments: PricingAdjustment[]
  hotelSettings?: HotelSettings | null
}

export function BookingModal({ tenant, brackets, addons, adjustments, hotelSettings }: BookingModalProps) {
  const [isOpen, setIsOpen] = useState(false)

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
      setIsOpen(false)
      alert('Booking request submitted successfully! We\'ll contact you soon.')
      return { success: true }
    } else {
      return { success: false, error: result.error || 'Failed to submit booking request' }
    }
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        size="lg"
        className="px-8 py-3 text-lg font-medium"
        style={{ backgroundColor: tenant.primary_color }}
      >
        Book Your Stay
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        className="max-w-4xl w-full max-h-[90vh] overflow-y-auto md:max-h-[85vh]"
        fullScreenOnMobile={true}
      >
        <div className="p-4 md:p-6">
          <BookingFlow
            mode="customer"
            tenantId={tenant.id}
            hotelSettings={hotelSettings}
            addons={addons}
            onSubmit={handleBookingSubmit}
          />
        </div>
      </Modal>
    </>
  )
}