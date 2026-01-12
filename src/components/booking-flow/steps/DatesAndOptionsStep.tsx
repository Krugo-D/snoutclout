'use client'

import { useTranslations } from 'next-intl'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { BookingFlowData } from '../BookingFlow'
import type { Kennel, Addon } from '@/types/database'

interface DatesAndOptionsStepProps {
  data: BookingFlowData
  onChange: (updates: Partial<BookingFlowData>) => void
  mode: 'customer' | 'employee'
  kennels: Kennel[]
  features: Record<string, boolean>
}

export function DatesAndOptionsStep({
  data,
  onChange,
  mode,
  kennels,
  features
}: DatesAndOptionsStepProps) {
  const t = useTranslations('booking.flow')

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-6">
      {/* Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="checkInDate">{t('dates.checkIn')} *</Label>
          <Input
            id="checkInDate"
            type="date"
            value={data.checkInDate}
            onChange={(e) => onChange({ checkInDate: e.target.value })}
            min={today}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="checkOutDate">{t('dates.checkOut')} *</Label>
          <Input
            id="checkOutDate"
            type="date"
            value={data.checkOutDate}
            onChange={(e) => onChange({ checkOutDate: e.target.value })}
            min={data.checkInDate || today}
            required
          />
        </div>
      </div>

      {/* Kennel selection for employees */}
      {features.kennelSelection && mode === 'employee' && kennels.length > 0 && (
        <div className="space-y-4">
          <Label className="text-base font-medium">{t('dates.kennel')}</Label>
          <div className="grid grid-cols-1 gap-2">
            {kennels.map((kennel) => (
              <button
                key={kennel.id}
                type="button"
                onClick={() => onChange({ kennelId: data.kennelId === kennel.id ? '' : kennel.id })}
                className={`p-4 border-2 rounded-lg text-left transition-all ${
                  data.kennelId === kennel.id
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="font-medium">{kennel.name}</div>
                <div className="text-sm text-gray-600 mt-1">
                  {kennel.size}{kennel.max_weight_kg ? ` • Max ${kennel.max_weight_kg}kg` : ''}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}