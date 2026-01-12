'use client'

import { useTranslations } from 'next-intl'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Minus } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import type { BookingFlowData } from '../BookingFlow'
import type { Addon } from '@/types/database'

interface AddonsStepProps {
  data: BookingFlowData
  onChange: (updates: Partial<BookingFlowData>) => void
  mode: 'customer' | 'employee'
  addons: Addon[]
  features: Record<string, boolean>
}

export function AddonsStep({ data, onChange, mode, addons, features }: AddonsStepProps) {
  const t = useTranslations('booking.flow')

  const handleAddonToggle = (addonId: string, checked: boolean) => {
    const newSelectedAddons = { ...data.selectedAddons }
    if (checked) {
      newSelectedAddons[addonId] = true
    } else {
      delete newSelectedAddons[addonId]
    }
    onChange({ selectedAddons: newSelectedAddons })
  }

  const addExtraCost = () => {
    const newExtraCosts = [...data.extraCosts, { amount: 0, note: '' }]
    onChange({ extraCosts: newExtraCosts })
  }

  const updateExtraCost = (index: number, field: 'amount' | 'note', value: string | number) => {
    const newExtraCosts = [...data.extraCosts]
    newExtraCosts[index] = { ...newExtraCosts[index], [field]: value }
    onChange({ extraCosts: newExtraCosts })
  }

  const removeExtraCost = (index: number) => {
    const newExtraCosts = data.extraCosts.filter((_, i) => i !== index)
    onChange({ extraCosts: newExtraCosts })
  }

  return (
    <div className="space-y-6">
      {/* Add-ons */}
      {addons.length > 0 && (
        <div className="space-y-4">
          <Label className="text-base font-medium">{t('dates.addons')}</Label>

          <div className="grid gap-3">
            {addons.map((addon) => (
              <Card key={addon.id} className="border-2 border-gray-100">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <button
                        type="button"
                        onClick={() => handleAddonToggle(addon.id, !data.selectedAddons[addon.id])}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          data.selectedAddons[addon.id]
                            ? 'border-primary bg-primary'
                            : 'border-gray-300 bg-white'
                        }`}
                      >
                        {data.selectedAddons[addon.id] && (
                          <div className="w-2 h-2 bg-white rounded-full" />
                        )}
                      </button>
                      <div className="grid gap-1">
                        <Label
                          htmlFor={`addon-${addon.id}`}
                          className="text-sm font-medium leading-none cursor-pointer"
                          onClick={() => handleAddonToggle(addon.id, !data.selectedAddons[addon.id])}
                        >
                          {addon.name}
                        </Label>
                        {addon.description && (
                          <p className="text-sm text-muted-foreground">
                            {addon.description}
                          </p>
                        )}
                        <p className="text-sm font-medium text-primary">
                          {addon.addon_type === 'per_stay'
                            ? `${formatCurrency(addon.price)} (${t('dates.oneTime')})`
                            : `${formatCurrency(addon.price)}/day`
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Extra costs for employees */}
      {features.extraCost && mode === 'employee' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">{t('dates.extraCosts')}</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addExtraCost}
            >
              <Plus className="w-4 h-4 mr-2" />
              {t('dates.addExtraCost')}
            </Button>
          </div>

          {data.extraCosts.map((extraCost, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Extra Cost #{index + 1}</h4>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeExtraCost(index)}
                >
                  <Minus className="w-4 h-4 mr-2" />
                  Remove
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Amount (VND)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={extraCost.amount || ''}
                    onChange={(e) => updateExtraCost(index, 'amount', parseFloat(e.target.value) || 0)}
                    placeholder="50000"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Note</Label>
                  <Input
                    value={extraCost.note || ''}
                    onChange={(e) => updateExtraCost(index, 'note', e.target.value)}
                    placeholder={t('dates.extraCostNotePlaceholder')}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!addons.length && !features.extraCost && (
        <div className="text-center py-8 text-gray-500">
          <p>No additional services available</p>
        </div>
      )}
    </div>
  )
}