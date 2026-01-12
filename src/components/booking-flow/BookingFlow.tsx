'use client'

import { useState, useEffect } from 'react'
import { useRouter } from '@/i18n/routing'
import { useTranslations } from 'next-intl'
import { useErrorHandler } from '@/hooks/useErrorHandler'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import type { Kennel, Addon, HotelSettings } from '@/types/database'
import { PupInfoStep } from './steps/PupInfoStep'
import { OwnerInfoStep } from './steps/OwnerInfoStep'
import { DatesAndOptionsStep } from './steps/DatesAndOptionsStep'
import { AddonsStep } from './steps/AddonsStep'
import { NotesStep } from './steps/NotesStep'
import { ReviewStep } from './steps/ReviewStep'

export interface BookingFlowData {
  // Pup info
  dogName: string
  dogBreed: string
  dogSex: 'male' | 'female'
  dogSpecialNeeds?: string
  color?: string

  // Owner info
  ownerFirstName?: string
  ownerLastName?: string
  ownerName?: string // For employee flow
  ownerEmail: string
  ownerPhone?: string

  // Dates & options
  checkInDate: string
  checkOutDate: string
  kennelId?: string
  selectedAddons: Record<string, boolean>
  extraCosts: Array<{ amount: number; note: string }>

  // Notes
  notes?: string
  internalNotes?: string
}

interface BookingFlowProps {
  mode: 'customer' | 'employee'
  tenantId: string
  hotelSettings?: HotelSettings | null
  kennels?: Kennel[]
  addons?: Addon[]
  initialData?: Partial<BookingFlowData>
  onSubmit: (data: BookingFlowData) => Promise<{ success: boolean; bookingId?: string; error?: string }>
}

const STEPS = ['pup', 'owner', 'dates', 'addons', 'notes', 'review'] as const
type Step = typeof STEPS[number]

export function BookingFlow({
  mode,
  tenantId,
  hotelSettings,
  kennels = [],
  addons = [],
  initialData,
  onSubmit
}: BookingFlowProps) {
  const router = useRouter()
  const t = useTranslations('booking.flow')
  const { handleError, handleSuccess } = useErrorHandler()

  const [currentStep, setCurrentStep] = useState<Step>('pup')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [data, setData] = useState<BookingFlowData>({
    dogName: '',
    dogBreed: '',
    dogSex: 'male',
    ownerEmail: '',
    checkInDate: '',
    checkOutDate: '',
    selectedAddons: {},
    extraCosts: [],
    ...initialData
  })

  const currentStepIndex = STEPS.indexOf(currentStep)

  // Feature flags based on hotel settings
  const features = {
    kennelSelection: mode === 'employee', // Always allow for employees
    extraCost: mode === 'employee', // Always allow for employees
    internalNotes: mode === 'employee'
  }

  const updateData = (updates: Partial<BookingFlowData>) => {
    setData(prev => ({ ...prev, ...updates }))
  }

  const nextStep = () => {
    const nextIndex = currentStepIndex + 1
    if (nextIndex < STEPS.length) {
      setCurrentStep(STEPS[nextIndex])
    }
  }

  const prevStep = () => {
    const prevIndex = currentStepIndex - 1
    if (prevIndex >= 0) {
      setCurrentStep(STEPS[prevIndex])
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const result = await onSubmit(data)
      if (result.success) {
        handleSuccess(
          mode === 'customer'
            ? 'Booking request submitted successfully! We\'ll contact you soon.'
            : 'Booking created successfully!'
        )
        if (result.bookingId && mode === 'employee') {
          router.push(`/app/bookings/${result.bookingId}`)
        }
      } else {
        handleError(result.error || 'Failed to create booking')
      }
    } catch (error) {
      handleError('An unexpected error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 'pup':
        return !!(
          data.dogName.trim() &&
          data.dogSex
        )
      case 'owner':
        return !!(
          (mode === 'customer' ? (data.ownerFirstName?.trim() && data.ownerLastName?.trim()) : data.ownerName?.trim()) &&
          data.ownerEmail.trim()
        )
      case 'dates':
        return !!(
          data.checkInDate &&
          data.checkOutDate &&
          new Date(data.checkOutDate) > new Date(data.checkInDate)
        )
      case 'addons':
        return true // Add-ons are optional
      case 'notes':
        return true // Notes are optional
      case 'review':
        return true
      default:
        return false
    }
  }

  const canProceed = validateCurrentStep()

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress indicator */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          {t(`steps.${currentStep}`)}
        </h1>
        <div className="w-full bg-gray-100 rounded-full h-1 max-w-xs mx-auto">
          <div
            className="bg-primary h-1 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${((currentStepIndex + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Step content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {currentStep === 'pup' && '🐕'}
            {currentStep === 'owner' && '👤'}
            {currentStep === 'dates' && '📅'}
            {currentStep === 'review' && '✅'}
            {t(`steps.${currentStep}`)}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentStep === 'pup' && (
            <PupInfoStep
              data={data}
              onChange={updateData}
            />
          )}

          {currentStep === 'owner' && (
            <OwnerInfoStep
              data={data}
              onChange={updateData}
              mode={mode}
            />
          )}

          {currentStep === 'dates' && (
            <DatesAndOptionsStep
              data={data}
              onChange={updateData}
              mode={mode}
              kennels={kennels}
              features={features}
            />
          )}

          {currentStep === 'addons' && (
            <AddonsStep
              data={data}
              onChange={updateData}
              mode={mode}
              addons={addons}
              features={features}
            />
          )}

          {currentStep === 'notes' && (
            <NotesStep
              data={data}
              onChange={updateData}
              mode={mode}
              features={features}
            />
          )}

          {currentStep === 'review' && (
            <ReviewStep
              data={data}
              onChange={updateData}
              mode={mode}
              kennels={kennels}
              addons={addons}
              features={features}
              hotelSettings={hotelSettings}
            />
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-6 border-t">
            <Button
              variant="outline"
              onClick={currentStepIndex === 0 ? () => router.back() : prevStep}
              disabled={isSubmitting}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {currentStepIndex === 0 ? t('back') : t('previous')}
            </Button>

            {currentStep !== 'review' ? (
              <Button
                onClick={nextStep}
                disabled={!canProceed || isSubmitting}
              >
                {t('next')}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!canProceed || isSubmitting}
                className="min-w-[120px]"
              >
                {isSubmitting ? t('submitting') : mode === 'customer' ? t('submitRequest') : t('createBooking')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}