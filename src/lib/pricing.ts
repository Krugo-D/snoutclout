import type { PricingBracket, Addon, PricingAdjustment, AddonType } from '@/types/database'
import { getDaysBetween } from './utils'

export interface PriceEstimate {
  baseRate: number
  numberOfDays: number
  basePrice: number
  addons: AddonPrice[]
  totalAddons: number
  adjustments: AdjustmentPrice[]
  totalAdjustments: number
  totalPrice: number
  bracket: PricingBracket | null
}

export interface AddonPrice {
  addon: Addon
  quantity: number
  price: number
}

export interface AdjustmentPrice {
  adjustment: PricingAdjustment
  amount: number
}

export interface SelectedAddon {
  addonId: string
  quantity?: number
}

export function findPricingBracket(
  brackets: PricingBracket[],
  weightKg: number
): PricingBracket | null {
  return brackets.find(bracket => {
    const minMatch = weightKg >= bracket.min_weight_kg
    const maxMatch = bracket.max_weight_kg === null || weightKg < bracket.max_weight_kg
    return minMatch && maxMatch
  }) || null
}

export function calculateAddonPrice(
  addon: Addon,
  numberOfDays: number,
  quantity: number = 1
): number {
  switch (addon.addon_type) {
    case 'flat':
      return addon.price * quantity
    case 'per_day':
      return addon.price * numberOfDays * quantity
    case 'per_stay':
      return addon.price * quantity
    default:
      return addon.price * quantity
  }
}

export function getApplicableAdjustments(
  adjustments: PricingAdjustment[],
  checkInDate: string,
  checkOutDate: string
): PricingAdjustment[] {
  const numberOfDays = getDaysBetween(checkInDate, checkOutDate)
  const checkIn = new Date(checkInDate)
  const checkOut = new Date(checkOutDate)

  return adjustments.filter(adj => {
    // Check min stay days requirement
    if (adj.min_stay_days && numberOfDays < adj.min_stay_days) {
      return false
    }

    // Check date range (for holiday surcharges)
    if (adj.start_date && adj.end_date) {
      const start = new Date(adj.start_date)
      const end = new Date(adj.end_date)
      // Check if booking overlaps with adjustment period
      const overlaps = checkIn <= end && checkOut >= start
      return overlaps
    }

    // If no date restrictions and meets min stay (or no min stay), apply
    return true
  })
}

export function calculateAdjustmentAmount(
  adjustment: PricingAdjustment,
  basePrice: number
): number {
  const isDiscount = adjustment.adjustment_type === 'discount'
  let amount: number

  if (adjustment.calculation === 'percentage') {
    amount = basePrice * (adjustment.value / 100)
  } else {
    amount = adjustment.value
  }

  return isDiscount ? -amount : amount
}

export function calculatePriceEstimate(
  brackets: PricingBracket[],
  addons: Addon[],
  adjustments: PricingAdjustment[],
  dogWeightKg: number,
  checkInDate: string,
  checkOutDate: string,
  selectedAddons: SelectedAddon[] = []
): PriceEstimate {
  const numberOfDays = getDaysBetween(checkInDate, checkOutDate)
  const bracket = findPricingBracket(brackets, dogWeightKg)
  const baseRate = bracket?.daily_rate || 0
  const basePrice = baseRate * numberOfDays

  // Calculate addon prices
  const addonPrices: AddonPrice[] = selectedAddons
    .map(sa => {
      const addon = addons.find(a => a.id === sa.addonId)
      if (!addon) return null
      const quantity = sa.quantity || 1
      return {
        addon,
        quantity,
        price: calculateAddonPrice(addon, numberOfDays, quantity),
      }
    })
    .filter((ap): ap is AddonPrice => ap !== null)

  const totalAddons = addonPrices.reduce((sum, ap) => sum + ap.price, 0)

  // Get applicable adjustments (best discount only to avoid stacking)
  const applicableAdjustments = getApplicableAdjustments(adjustments, checkInDate, checkOutDate)
  
  // Separate surcharges and discounts
  const surcharges = applicableAdjustments.filter(a => a.adjustment_type === 'surcharge')
  const discounts = applicableAdjustments.filter(a => a.adjustment_type === 'discount')
  
  // Apply all surcharges
  const surchargeAmounts: AdjustmentPrice[] = surcharges.map(adj => ({
    adjustment: adj,
    amount: calculateAdjustmentAmount(adj, basePrice),
  }))

  // Apply best discount only (the one with the highest value)
  let bestDiscount: AdjustmentPrice | null = null
  if (discounts.length > 0) {
    const discountAmounts = discounts.map(adj => ({
      adjustment: adj,
      amount: calculateAdjustmentAmount(adj, basePrice),
    }))
    // Best discount is the one with the most negative amount
    bestDiscount = discountAmounts.reduce((best, curr) => 
      curr.amount < best.amount ? curr : best
    , discountAmounts[0])
  }

  const adjustmentPrices = [
    ...surchargeAmounts,
    ...(bestDiscount ? [bestDiscount] : []),
  ]

  const totalAdjustments = adjustmentPrices.reduce((sum, ap) => sum + ap.amount, 0)
  const totalPrice = Math.max(0, basePrice + totalAddons + totalAdjustments)

  return {
    baseRate,
    numberOfDays,
    basePrice,
    addons: addonPrices,
    totalAddons,
    adjustments: adjustmentPrices,
    totalAdjustments,
    totalPrice,
    bracket,
  }
}

export function formatAddonType(type: AddonType): string {
  switch (type) {
    case 'flat':
      return 'one-time'
    case 'per_day':
      return 'per day'
    case 'per_stay':
      return 'per stay'
    default:
      return type
  }
}
