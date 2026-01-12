'use client'

import { useState, useEffect, useMemo } from 'react'
import { getBookings } from '@/app/actions/bookings'
import { getKennels, getAvailabilityBlocks, createAvailabilityBlock, deleteAvailabilityBlock } from '@/app/actions/admin'
import { calculateDayAvailability, getDateRange } from '@/lib/availability'
import { formatDate, cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Badge, getBookingStatusBadge } from '@/components/ui/badge'
import { ChevronLeft, ChevronRight, Plus, X, Calendar, Dog } from 'lucide-react'
import {Link} from '@/i18n/routing'
import {useTranslations} from 'next-intl'
import type { Booking, Kennel, AvailabilityBlock } from '@/types/database'

export default function CalendarPage() {
  const t = useTranslations('calendar')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [bookings, setBookings] = useState<(Booking & { dog?: { name: string; breed?: string | null }; owner?: { first_name: string; last_name: string } })[]>([])
  const [kennels, setKennels] = useState<Kennel[]>([])
  const [blocks, setBlocks] = useState<(AvailabilityBlock & { kennel?: { name: string } | null })[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [showBlockModal, setShowBlockModal] = useState(false)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  useEffect(() => {
    loadData()
  }, [year, month])

  async function loadData() {
    setLoading(true)
    const firstDay = new Date(year, month, 1).toISOString().split('T')[0]
    const lastDay = new Date(year, month + 1, 0).toISOString().split('T')[0]

    const [bookingsData, kennelsData, blocksData] = await Promise.all([
      getBookings({ startDate: firstDay, endDate: lastDay }),
      getKennels(),
      getAvailabilityBlocks(),
    ])

    setBookings(bookingsData as typeof bookings)
    setKennels(kennelsData)
    setBlocks(blocksData as typeof blocks)
    setLoading(false)
  }

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())

    const days: { date: Date; isCurrentMonth: boolean; dateStr: string }[] = []
    const current = new Date(startDate)

    while (current <= lastDay || days.length % 7 !== 0) {
      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        dateStr: current.toISOString().split('T')[0],
      })
      current.setDate(current.getDate() + 1)
    }

    return days
  }, [year, month])

  const getBookingsForDay = (dateStr: string) => {
    return bookings.filter(b => {
      if (b.status === 'cancelled') return false
      return b.check_in_date <= dateStr && b.check_out_date > dateStr
    })
  }

  const getDayAvailability = (dateStr: string) => {
    return calculateDayAvailability(kennels, bookings, blocks, dateStr)
  }

  const today = new Date().toISOString().split('T')[0]

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const selectedDayBookings = selectedDay ? getBookingsForDay(selectedDay) : []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
            {t('title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('subtitle')}</p>
        </div>
        <Button onClick={() => setShowBlockModal(true)} variant="outline" className="gap-2">
          <Plus className="w-4 h-4" />
          {t('blockDate')}
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={prevMonth}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCurrentDate(new Date())}>
              {t('today')}
            </Button>
            <Button variant="ghost" size="sm" onClick={nextMonth}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="calendar-grid border border-gray-200 rounded-lg overflow-hidden">
            {calendarDays.map(({ date, isCurrentMonth, dateStr }) => {
              const dayBookings = getBookingsForDay(dateStr)
              const availability = getDayAvailability(dateStr)
              const isToday = dateStr === today
              const isSelected = dateStr === selectedDay

              return (
                <div
                  key={dateStr}
                  onClick={() => setSelectedDay(dateStr)}
                  className={cn(
                    'calendar-cell cursor-pointer transition-colors hover:bg-blue-50',
                    !isCurrentMonth && 'other-month',
                    isToday && 'today',
                    isSelected && 'ring-2 ring-inset ring-indigo-500'
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={cn(
                        'text-sm font-medium',
                        isToday && 'bg-indigo-500 text-white w-6 h-6 rounded-full flex items-center justify-center'
                      )}
                    >
                      {date.getDate()}
                    </span>
                    {isCurrentMonth && (
                      <span
                        className={cn(
                          'text-xs px-1.5 py-0.5 rounded-full',
                          availability.availableKennels === 0
                            ? 'bg-red-100 text-red-700'
                            : availability.availableKennels <= 2
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-green-100 text-green-700'
                        )}
                      >
                        {availability.availableKennels}
                      </span>
                    )}
                  </div>
                  {isCurrentMonth && dayBookings.slice(0, 2).map(b => (
                    <div
                      key={b.id}
                      className="text-xs truncate p-1 mb-1 rounded bg-indigo-100 text-indigo-700"
                    >
                      {b.dog?.name}
                    </div>
                  ))}
                  {dayBookings.length > 2 && (
                    <div className="text-xs text-gray-500">+{dayBookings.length - 2} more</div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500" />
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span>Limited</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span>Full</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Selected day detail */}
      {selectedDay && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dog className="w-5 h-5 text-gray-400" />
              {formatDate(selectedDay, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedDayBookings.length === 0 ? (
              <p className="text-gray-500 text-center py-4">{t('noBookings')}</p>
            ) : (
              <div className="space-y-3">
                {selectedDayBookings.map(booking => {
                  const statusConfig = getBookingStatusBadge(booking.status)
                  const isCheckIn = booking.check_in_date === selectedDay
                  const isCheckOut = booking.check_out_date === selectedDay

                  return (
                    <Link
                      key={booking.id}
                      href={`/app/bookings/${booking.id}`}
                      className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                          <Dog className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{booking.dog?.name}</p>
                          <p className="text-sm text-gray-500">
                            {booking.owner?.first_name} {booking.owner?.last_name}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {isCheckIn && <Badge variant="success">Check-in</Badge>}
                        {isCheckOut && <Badge variant="warning">Check-out</Badge>}
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Block modal */}
      <BlockDatesModal
        isOpen={showBlockModal}
        onClose={() => setShowBlockModal(false)}
        kennels={kennels}
        onSuccess={() => {
          setShowBlockModal(false)
          loadData()
        }}
      />
    </div>
  )
}

function BlockDatesModal({
  isOpen,
  onClose,
  kennels,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  kennels: Kennel[]
  onSuccess: () => void
}) {
  const t = useTranslations('calendar')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [kennelId, setKennelId] = useState('')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await createAvailabilityBlock({
      startDate,
      endDate,
      kennelId: kennelId || null,
      reason: reason || undefined,
    })

    setLoading(false)

    if (result.error) {
      setError(result.error)
    } else {
      onSuccess()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('blockDateModal')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <Input
            type="date"
            label="Start Date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
          <Input
            type="date"
            label="End Date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            min={startDate}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kennel (leave empty for all)
          </label>
          <select
            value={kennelId}
            onChange={(e) => setKennelId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/50"
          >
            <option value="">All Kennels</option>
            {kennels.map(k => (
              <option key={k.id} value={k.id}>{k.name}</option>
            ))}
          </select>
        </div>
        <Input
          label="Reason (Optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g., Maintenance, Holiday closure"
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button type="submit" isLoading={loading}>
            {t('blockDateBtn')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
