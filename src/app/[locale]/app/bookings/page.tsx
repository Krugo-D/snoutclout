'use client'

import { useState, useEffect } from 'react'
import { getBookings, updateBookingStatus } from '@/app/actions/bookings'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Badge, getBookingStatusBadge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Dog, Search, Filter, ChevronRight, MoreVertical } from 'lucide-react'
import {Link} from '@/i18n/routing'
import {useTranslations} from 'next-intl'
import type { Booking, Owner, Dog as DogType, Kennel } from '@/types/database'

type BookingWithRelations = Booking & {
  owner: Owner | null
  dog: DogType | null
  kennel: Kennel | null
}

export default function BookingsPage() {
  const t = useTranslations('bookings')
  const [bookings, setBookings] = useState<BookingWithRelations[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadBookings()
  }, [statusFilter])

  async function loadBookings() {
    setLoading(true)
    const data = await getBookings({
      status: statusFilter !== 'all' ? statusFilter : undefined,
    })
    setBookings(data as BookingWithRelations[])
    setLoading(false)
  }

  const handleStatusChange = async (bookingId: string, newStatus: string) => {
    await updateBookingStatus(bookingId, newStatus)
    loadBookings()
  }

  const filteredBookings = bookings.filter(booking => {
    if (!search) return true
    const searchLower = search.toLowerCase()
    return (
      booking.dog?.name.toLowerCase().includes(searchLower) ||
      booking.owner?.first_name.toLowerCase().includes(searchLower) ||
      booking.owner?.last_name.toLowerCase().includes(searchLower) ||
      booking.owner?.email.toLowerCase().includes(searchLower)
    )
  })

  const statusOptions = [
    { value: 'all', label: t('allStatuses') },
    { value: 'pending', label: t('pending') },
    { value: 'confirmed', label: t('confirmed') },
    { value: 'checked_in', label: t('checkedIn') },
    { value: 'checked_out', label: t('checkedOut') },
    { value: 'cancelled', label: t('cancelled') },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
            {t('title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('subtitle')}</p>
        </div>
        <Link href="/app/bookings/new">
          <Button className="gap-2">
            <Dog className="w-4 h-4" />
            {t('newBooking')}
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/50 focus:border-primary"
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={statusOptions}
              className="sm:w-48"
            />
          </div>
        </CardContent>
      </Card>

      {/* Bookings List */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-gray-500">{t('loading')}</div>
          ) : filteredBookings.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {t('noBookingsFound')}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Chó</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Chủ</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Check-in</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Check-out</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">{t('status')}</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">{t('total')}</th>
                    <th className="py-3 px-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => {
                    const statusConfig = getBookingStatusBadge(booking.status)
                    return (
                      <tr
                        key={booking.id}
                        className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                              <Dog className="w-5 h-5 text-indigo-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{booking.dog?.name}</p>
                              <p className="text-sm text-gray-500">
                                {booking.dog?.breed || 'Unknown breed'}
                                {booking.dog?.weight_kg && ` • ${booking.dog.weight_kg}kg`}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-gray-900">
                            {booking.owner?.first_name} {booking.owner?.last_name}
                          </p>
                          <p className="text-sm text-gray-500">{booking.owner?.email}</p>
                        </td>
                        <td className="py-4 px-4 text-gray-900">
                          {formatDate(booking.check_in_date)}
                        </td>
                        <td className="py-4 px-4 text-gray-900">
                          {formatDate(booking.check_out_date)}
                        </td>
                        <td className="py-4 px-4">
                          <select
                            value={booking.status}
                            onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                            className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-primary/50"
                          >
                            <option value="pending">{t('pending')}</option>
                            <option value="confirmed">{t('confirmed')}</option>
                            <option value="checked_in">{t('checkedIn')}</option>
                            <option value="checked_out">{t('checkedOut')}</option>
                            <option value="cancelled">{t('cancelled')}</option>
                          </select>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <p className="font-semibold text-gray-900">
                            {formatCurrency(booking.total_price)}
                          </p>
                        </td>
                        <td className="py-4 px-4">
                          <Link
                            href={`/app/bookings/${booking.id}`}
                            className="p-2 rounded-lg hover:bg-gray-100 inline-flex"
                          >
                            <ChevronRight className="w-5 h-5 text-gray-400" />
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
