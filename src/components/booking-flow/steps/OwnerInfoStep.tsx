'use client'

import { useTranslations } from 'next-intl'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { BookingFlowData } from '../BookingFlow'

interface OwnerInfoStepProps {
  data: BookingFlowData
  onChange: (updates: Partial<BookingFlowData>) => void
  mode: 'customer' | 'employee'
}

export function OwnerInfoStep({ data, onChange, mode }: OwnerInfoStepProps) {
  const t = useTranslations('booking.flow')

  return (
    <div className="space-y-6">
      {mode === 'customer' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ownerFirstName">{t('owner.firstName')} *</Label>
            <Input
              id="ownerFirstName"
              value={data.ownerFirstName || ''}
              onChange={(e) => onChange({ ownerFirstName: e.target.value })}
              placeholder={t('owner.firstNamePlaceholder')}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ownerLastName">{t('owner.lastName')} *</Label>
            <Input
              id="ownerLastName"
              value={data.ownerLastName || ''}
              onChange={(e) => onChange({ ownerLastName: e.target.value })}
              placeholder={t('owner.lastNamePlaceholder')}
              required
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="ownerName">{t('owner.fullName')} *</Label>
          <Input
            id="ownerName"
            value={data.ownerName || ''}
            onChange={(e) => onChange({ ownerName: e.target.value })}
            placeholder={t('owner.fullNamePlaceholder')}
            required
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="ownerEmail">{t('owner.email')} *</Label>
          <Input
            id="ownerEmail"
            type="email"
            value={data.ownerEmail}
            onChange={(e) => onChange({ ownerEmail: e.target.value })}
            placeholder={t('owner.emailPlaceholder')}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="ownerPhone">{t('owner.phone')}</Label>
          <Input
            id="ownerPhone"
            type="tel"
            value={data.ownerPhone || ''}
            onChange={(e) => onChange({ ownerPhone: e.target.value })}
            placeholder={t('owner.phonePlaceholder')}
          />
        </div>
      </div>

    </div>
  )
}