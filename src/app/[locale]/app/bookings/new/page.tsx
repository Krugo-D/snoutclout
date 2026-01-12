'use client'

import { useState, useEffect } from 'react'
import {Link, useRouter} from '@/i18n/routing'
import {useTranslations} from 'next-intl'
import {useErrorHandler} from '@/hooks/useErrorHandler'
import { ArrowLeft } from 'lucide-react'
import { getKennels, getAddons, getHotelSettings } from '@/app/actions/admin'
import { createAdminBookingWithDetails } from '@/app/actions/bookings'
import { BookingFlow } from '@/components/booking-flow/BookingFlow'
import type { Kennel, Addon, HotelSettings } from '@/types/database'

export default function NewBookingPage() {
  const router = useRouter()
  const t = useTranslations('booking.new')
  const { handleError, handleSuccess } = useErrorHandler()
  const [loading, setLoading] = useState(true)

  // Data
  const [kennels, setKennels] = useState<Kennel[]>([])
  const [addons, setAddons] = useState<Addon[]>([])
  const [hotelSettings, setHotelSettings] = useState<HotelSettings | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [kennelsData, addonsData, settingsData] = await Promise.all([
      getKennels(),
      getAddons(),
      getHotelSettings(),
    ])

    setKennels(kennelsData)
    setAddons(addonsData)
    setHotelSettings(settingsData)
    setLoading(false)
  }

  const handleBookingSubmit = async (data: any) => {
    // Combine all extra costs into a single notes field for now
    // In a real implementation, you might want to store extra costs separately in the database
    const extraCostsText = data.extraCosts?.length > 0
      ? `\nExtra Costs:\n${data.extraCosts.map((cost: any, index: number) =>
          `• ${cost.note || `Cost ${index + 1}`}: ${cost.amount} VND`
        ).join('\n')}`
      : ''

    const result = await createAdminBookingWithDetails({
      ownerName: data.ownerName,
      ownerPhone: data.ownerPhone,
      ownerEmail: data.ownerEmail,
      dogName: data.dogName,
      dogBreed: data.dogBreed,
      dogWeight: data.dogWeight,
      extraNotes: (data.dogSpecialNeeds || '') + extraCostsText,
      extraCost: data.extraCosts?.reduce((sum: number, cost: any) => sum + cost.amount, 0) || 0,
      kennelId: data.kennelId,
      checkInDate: data.checkInDate,
      checkOutDate: data.checkOutDate,
      status: 'confirmed',
      notes: data.notes,
      internalNotes: data.internalNotes,
      selectedAddons: Object.keys(data.selectedAddons).filter(id => data.selectedAddons[id]).map(id => ({ addonId: id, quantity: 1 }))
    })

    if (result.error) {
      return { success: false, error: result.error }
    }

    return { success: true, bookingId: result.bookingId }
  }

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading...</div>
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link
          href="/app/bookings"
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
            {t('title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('subtitle')}</p>
        </div>
      </div>

      <BookingFlow
        mode="employee"
        tenantId="demo-tenant-id"
        hotelSettings={hotelSettings}
        kennels={kennels}
        addons={addons}
        onSubmit={handleBookingSubmit}
      />
    </div>
  )
}