'use client'

import { useTranslations } from 'next-intl'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { formatCurrency, getDaysBetween } from '@/lib/utils'
import type { BookingFlowData } from '../BookingFlow'
import type { Kennel, Addon, HotelSettings } from '@/types/database'

interface ReviewStepProps {
  data: BookingFlowData
  onChange: (updates: Partial<BookingFlowData>) => void
  mode: 'customer' | 'employee'
  kennels: Kennel[]
  addons: Addon[]
  features: Record<string, boolean>
  hotelSettings?: HotelSettings | null
}

export function ReviewStep({
  data,
  onChange,
  mode,
  kennels,
  addons,
  features,
  hotelSettings
}: ReviewStepProps) {
  const t = useTranslations('booking.flow')

  const selectedKennel = kennels.find(k => k.id === data.kennelId)
  const selectedAddonObjects = addons.filter(addon => data.selectedAddons[addon.id])

  const checkIn = new Date(data.checkInDate)
  const checkOut = new Date(data.checkOutDate)
  const numberOfDays = getDaysBetween(checkIn, checkOut)

  // Calculate pricing estimate (simplified - would need full pricing logic)
  const basePrice = selectedKennel?.daily_rate ? selectedKennel.daily_rate * numberOfDays : 0
  const addonsPrice = selectedAddonObjects.reduce((total, addon) => {
    const price = addon.addon_type === 'per_stay' ? addon.price : addon.price * numberOfDays
    return total + price
  }, 0)
  const extraCostsTotal = data.extraCosts?.reduce((sum, cost) => sum + cost.amount, 0) || 0
  const totalPrice = basePrice + addonsPrice + extraCostsTotal

  return (
    <div className="space-y-6">
      {/* Pup Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🐕 {t('review.pupTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm font-medium text-gray-500">{t('pup.name')}:</span>
              <p className="font-medium">{data.dogName}</p>
            </div>
            {data.dogBreed && (
              <div>
                <span className="text-sm font-medium text-gray-500">{t('pup.breed')}:</span>
                <p>{data.dogBreed}</p>
              </div>
            )}
          </div>

          <div>
            <span className="text-sm font-medium text-gray-500">{t('pup.sex')}:</span>
            <p>{data.dogSex === 'male' ? t('pup.male') : t('pup.female')}</p>
          </div>

          {data.dogSpecialNeeds && (
            <div>
              <span className="text-sm font-medium text-gray-500">{t('pup.extraNotes')}:</span>
              <p className="mt-1">{data.dogSpecialNeeds}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Owner Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            👤 {t('review.ownerTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm font-medium text-gray-500">{t('owner.name')}:</span>
              <p className="font-medium">
                {mode === 'customer'
                  ? `${data.ownerFirstName} ${data.ownerLastName}`
                  : data.ownerName
                }
              </p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">{t('owner.email')}:</span>
              <p>{data.ownerEmail}</p>
            </div>
          </div>

          {data.ownerPhone && (
            <div>
              <span className="text-sm font-medium text-gray-500">{t('owner.phone')}:</span>
              <p>{data.ownerPhone}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dates & Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📅 {t('review.datesTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm font-medium text-gray-500">{t('dates.checkIn')}:</span>
              <p className="font-medium">{new Date(data.checkInDate).toLocaleDateString()}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">{t('dates.checkOut')}:</span>
              <p className="font-medium">{new Date(data.checkOutDate).toLocaleDateString()}</p>
            </div>
          </div>

          <div>
            <span className="text-sm font-medium text-gray-500">{t('review.duration')}:</span>
            <p>{numberOfDays} {numberOfDays === 1 ? t('review.day') : t('review.days')}</p>
          </div>

          {selectedKennel && (
            <div>
              <span className="text-sm font-medium text-gray-500">{t('dates.kennel')}:</span>
              <p>{selectedKennel.name} ({selectedKennel.size}, max {selectedKennel.max_weight_kg}kg)</p>
            </div>
          )}

          {selectedAddonObjects.length > 0 && (
            <div>
              <span className="text-sm font-medium text-gray-500">{t('dates.addons')}:</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedAddonObjects.map((addon) => (
                  <Badge key={addon.id} variant="info">
                    {addon.name} - {addon.addon_type === 'per_stay'
                      ? `${formatCurrency(addon.price)} (${t('dates.oneTime')})`
                      : `${formatCurrency(addon.price)}/day`
                    }
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {data.extraCosts && data.extraCosts.length > 0 && (
            <div>
              <span className="text-sm font-medium text-gray-500">{t('dates.extraCosts')}:</span>
              <div className="space-y-2 mt-2">
                {data.extraCosts.map((extraCost, index) => (
                  <div key={index} className="flex justify-between items-center text-sm">
                    <span>{formatCurrency(extraCost.amount)} VND</span>
                    {extraCost.note && (
                      <span className="text-gray-600">({extraCost.note})</span>
                    )}
                  </div>
                ))}
                <div className="border-t pt-1 mt-2">
                  <div className="flex justify-between font-medium">
                    <span>Total extra costs:</span>
                    <span>{formatCurrency(data.extraCosts.reduce((sum, cost) => sum + cost.amount, 0))} VND</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Price Summary */}
          {mode === 'employee' && (basePrice > 0 || addonsPrice > 0 || extraCostsTotal > 0) && (
            <div className="border-t pt-4 mt-4">
              <h4 className="font-medium mb-2">{t('review.priceSummary')}</h4>
              <div className="space-y-1 text-sm">
                {basePrice > 0 && (
                  <div className="flex justify-between">
                    <span>{t('review.basePrice')}:</span>
                    <span>{formatCurrency(basePrice)}</span>
                  </div>
                )}
                {addonsPrice > 0 && (
                  <div className="flex justify-between">
                    <span>{t('review.addons')}:</span>
                    <span>{formatCurrency(addonsPrice)}</span>
                  </div>
                )}
                {extraCostsTotal > 0 && (
                  <div className="flex justify-between">
                    <span>{t('review.extraCosts')}:</span>
                    <span>{formatCurrency(extraCostsTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between font-medium border-t pt-1">
                  <span>{t('review.total')}:</span>
                  <span>{formatCurrency(totalPrice)}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notes */}
      {(data.notes || data.internalNotes) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              📝 {t('review.notesTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.notes && (
              <div>
                <span className="text-sm font-medium text-gray-500">{t('dates.notes')}:</span>
                <p className="mt-1">{data.notes}</p>
              </div>
            )}

            {data.internalNotes && (
              <div>
                <span className="text-sm font-medium text-gray-500">{t('dates.internalNotes')}:</span>
                <p className="mt-1 text-gray-600">{data.internalNotes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Extra Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📝 {t('pup.extraNotes')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={data.dogSpecialNeeds || ''}
            onChange={(e) => onChange({ dogSpecialNeeds: e.target.value })}
            placeholder={t('pup.extraNotesPlaceholder')}
            rows={4}
            className="w-full"
          />
        </CardContent>
      </Card>

      {/* Confirmation message */}
      <div className={`p-4 rounded-lg ${
        mode === 'customer'
          ? 'bg-blue-50 border border-blue-200'
          : 'bg-green-50 border border-green-200'
      }`}>
        <p className={`text-sm ${
          mode === 'customer' ? 'text-blue-800' : 'text-green-800'
        }`}>
          {mode === 'customer' ? (
            <>
              📧 <strong>{t('review.customerConfirmation')}</strong><br />
              {t('review.customerConfirmationText')}
            </>
          ) : (
            <>
              ✅ <strong>{t('review.employeeConfirmation')}</strong><br />
              {t('review.employeeConfirmationText')}
            </>
          )}
        </p>
      </div>
    </div>
  )
}