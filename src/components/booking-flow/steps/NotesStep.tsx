'use client'

import { useTranslations } from 'next-intl'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import type { BookingFlowData } from '../BookingFlow'

interface NotesStepProps {
  data: BookingFlowData
  onChange: (updates: Partial<BookingFlowData>) => void
  mode: 'customer' | 'employee'
  features: Record<string, boolean>
}

export function NotesStep({ data, onChange, mode, features }: NotesStepProps) {
  const t = useTranslations('booking.flow')

  return (
    <div className="space-y-6">
      {/* Customer Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">{t('dates.notes')}</Label>
        <Textarea
          id="notes"
          value={data.notes || ''}
          onChange={(e) => onChange({ notes: e.target.value })}
          placeholder={mode === 'customer' ? t('dates.notesPlaceholderCustomer') : t('dates.notesPlaceholderEmployee')}
          rows={4}
        />
      </div>

      {/* Internal notes for employees */}
      {features.internalNotes && mode === 'employee' && (
        <div className="space-y-2">
          <Label htmlFor="internalNotes">{t('dates.internalNotes')}</Label>
          <Textarea
            id="internalNotes"
            value={data.internalNotes || ''}
            onChange={(e) => onChange({ internalNotes: e.target.value })}
            placeholder={t('dates.internalNotesPlaceholder')}
            rows={3}
          />
        </div>
      )}
    </div>
  )
}