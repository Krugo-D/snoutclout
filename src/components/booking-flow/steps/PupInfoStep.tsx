'use client'

import { useTranslations } from 'next-intl'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import type { BookingFlowData } from '../BookingFlow'

interface PupInfoStepProps {
  data: BookingFlowData
  onChange: (updates: Partial<BookingFlowData>) => void
}

export function PupInfoStep({ data, onChange }: PupInfoStepProps) {
  const t = useTranslations('booking.flow')

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="dogName">{t('pup.name')} *</Label>
          <Input
            id="dogName"
            value={data.dogName}
            onChange={(e) => onChange({ dogName: e.target.value })}
            placeholder={t('pup.namePlaceholder')}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dogBreed">{t('pup.breed')}</Label>
          <Input
            id="dogBreed"
            value={data.dogBreed}
            onChange={(e) => onChange({ dogBreed: e.target.value })}
            placeholder={t('pup.breedPlaceholder')}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="dogSex">{t('pup.sex')} *</Label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onChange({ dogSex: 'male' })}
              className={`flex-1 py-2.5 px-4 rounded-lg border-2 font-medium transition-all ${
                data.dogSex === 'male'
                  ? 'border-primary bg-primary text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
              }`}
            >
              {t('pup.male')}
            </button>
            <button
              type="button"
              onClick={() => onChange({ dogSex: 'female' })}
              className={`flex-1 py-2.5 px-4 rounded-lg border-2 font-medium transition-all ${
                data.dogSex === 'female'
                  ? 'border-primary bg-primary text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
              }`}
            >
              {t('pup.female')}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="color">{t('pup.color')}</Label>
          <Input
            id="color"
            value={data.color || ''}
            onChange={(e) => onChange({ color: e.target.value })}
            placeholder={t('pup.colorPlaceholder')}
          />
        </div>
      </div>


    </div>
  )
}