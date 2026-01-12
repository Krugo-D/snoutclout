import type { Kennel, Booking, AvailabilityBlock } from '@/types/database'

export interface DayAvailability {
  date: string
  totalKennels: number
  bookedKennels: number
  blockedKennels: number
  availableKennels: number
  isAvailable: boolean
}

export interface DateRangeAvailability {
  isAvailable: boolean
  days: DayAvailability[]
  minAvailable: number
}

// Get all dates between two dates (inclusive start, exclusive end)
export function getDateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = []
  const current = new Date(startDate)
  const end = new Date(endDate)

  while (current < end) {
    dates.push(current.toISOString().split('T')[0])
    current.setDate(current.getDate() + 1)
  }

  return dates
}

// Check if two date ranges overlap
export function dateRangesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  return start1 < end2 && end1 > start2
}

// Count bookings for a specific date (excluding cancelled)
export function countBookingsForDate(
  bookings: Booking[],
  date: string
): number {
  return bookings.filter(booking => {
    if (booking.status === 'cancelled') return false
    return booking.check_in_date <= date && booking.check_out_date > date
  }).length
}

// Count blocked kennels for a specific date
export function countBlockedForDate(
  blocks: AvailabilityBlock[],
  kennels: Kennel[],
  date: string
): number {
  const blocksOnDate = blocks.filter(block => 
    block.start_date <= date && block.end_date > date
  )

  // Count unique kennels blocked
  const blockedKennelIds = new Set<string>()
  let allBlocked = false

  blocksOnDate.forEach(block => {
    if (block.kennel_id === null) {
      // Block applies to all kennels
      allBlocked = true
    } else {
      blockedKennelIds.add(block.kennel_id)
    }
  })

  return allBlocked ? kennels.length : blockedKennelIds.size
}

// Calculate availability for a single day
export function calculateDayAvailability(
  kennels: Kennel[],
  bookings: Booking[],
  blocks: AvailabilityBlock[],
  date: string
): DayAvailability {
  const totalKennels = kennels.filter(k => k.is_active).length
  const bookedKennels = countBookingsForDate(bookings, date)
  const blockedKennels = countBlockedForDate(blocks, kennels, date)
  const availableKennels = Math.max(0, totalKennels - bookedKennels - blockedKennels)

  return {
    date,
    totalKennels,
    bookedKennels,
    blockedKennels,
    availableKennels,
    isAvailable: availableKennels > 0,
  }
}

// Calculate availability for a date range
export function calculateRangeAvailability(
  kennels: Kennel[],
  bookings: Booking[],
  blocks: AvailabilityBlock[],
  startDate: string,
  endDate: string
): DateRangeAvailability {
  const dates = getDateRange(startDate, endDate)
  const days = dates.map(date => 
    calculateDayAvailability(kennels, bookings, blocks, date)
  )

  const minAvailable = Math.min(...days.map(d => d.availableKennels))
  const isAvailable = minAvailable > 0

  return {
    isAvailable,
    days,
    minAvailable,
  }
}

// Get availability calendar for a month
export function getMonthAvailability(
  kennels: Kennel[],
  bookings: Booking[],
  blocks: AvailabilityBlock[],
  year: number,
  month: number // 0-indexed
): Map<string, DayAvailability> {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  const startDate = firstDay.toISOString().split('T')[0]
  const endDate = new Date(lastDay.getTime() + 86400000).toISOString().split('T')[0] // Add one day

  const dates = getDateRange(startDate, endDate)
  const availability = new Map<string, DayAvailability>()

  dates.forEach(date => {
    availability.set(date, calculateDayAvailability(kennels, bookings, blocks, date))
  })

  return availability
}

// Check if a specific kennel is available for a date range
export function isKennelAvailable(
  kennelId: string,
  bookings: Booking[],
  blocks: AvailabilityBlock[],
  startDate: string,
  endDate: string
): boolean {
  // Check for overlapping bookings
  const hasOverlappingBooking = bookings.some(booking => {
    if (booking.status === 'cancelled') return false
    if (booking.kennel_id !== kennelId) return false
    return dateRangesOverlap(startDate, endDate, booking.check_in_date, booking.check_out_date)
  })

  if (hasOverlappingBooking) return false

  // Check for overlapping blocks
  const hasOverlappingBlock = blocks.some(block => {
    if (block.kennel_id !== null && block.kennel_id !== kennelId) return false
    return dateRangesOverlap(startDate, endDate, block.start_date, block.end_date)
  })

  return !hasOverlappingBlock
}

// Find available kennels for a date range
export function findAvailableKennels(
  kennels: Kennel[],
  bookings: Booking[],
  blocks: AvailabilityBlock[],
  startDate: string,
  endDate: string,
  minWeightKg?: number
): Kennel[] {
  return kennels.filter(kennel => {
    if (!kennel.is_active) return false
    
    // Check weight requirement
    if (minWeightKg !== undefined && kennel.max_weight_kg !== null) {
      if (minWeightKg > kennel.max_weight_kg) return false
    }

    return isKennelAvailable(kennel.id, bookings, blocks, startDate, endDate)
  })
}
