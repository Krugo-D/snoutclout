import { notFound } from 'next/navigation'
import {Link} from '@/i18n/routing'
import { getBookingById, updateBookingStatus, deleteBooking } from '@/app/actions/bookings'
import { formatCurrency, formatDate, getDaysBetween } from '@/lib/utils'
import { Badge, getBookingStatusBadge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dog, User, Calendar, DollarSign, ArrowLeft, Phone, Mail, FileText } from 'lucide-react'
import { BookingActions } from './booking-actions'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function BookingDetailPage({ params }: PageProps) {
  const { id } = await params
  const booking = await getBookingById(id)

  if (!booking) {
    notFound()
  }

  const statusConfig = getBookingStatusBadge(booking.status)
  const numberOfDays = getDaysBetween(booking.check_in_date, booking.check_out_date)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link
          href="/app/bookings"
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
            Booking Details
          </h1>
          <p className="text-gray-600 mt-1">
            {booking.dog?.name} • {formatDate(booking.check_in_date)} - {formatDate(booking.check_out_date)}
          </p>
        </div>
        <Badge variant={statusConfig.variant} className="text-sm px-3 py-1">
          {statusConfig.label}
        </Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dog Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Dog className="w-5 h-5 text-gray-400" />
                Dog Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center">
                  <Dog className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{booking.dog?.name}</h3>
                  <p className="text-gray-600">
                    {booking.dog?.breed || 'Unknown breed'}
                    {booking.dog?.weight_kg && ` • ${booking.dog.weight_kg}kg`}
                  </p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <InfoRow label="Sex" value={booking.dog?.sex || 'Unknown'} />
                <InfoRow label="Neutered/Spayed" value={booking.dog?.is_neutered ? 'Yes' : 'No'} />
                <InfoRow label="Vaccinations" value={booking.dog?.vaccinations_up_to_date ? 'Up to date' : 'Not current'} />
                {booking.dog?.special_needs && (
                  <div className="md:col-span-2">
                    <InfoRow label="Special Needs" value={booking.dog.special_needs} />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Owner Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-gray-400" />
                Owner Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Name</p>
                  <p className="font-medium text-gray-900">
                    {booking.owner?.first_name} {booking.owner?.last_name}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <a href={`mailto:${booking.owner?.email}`} className="font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {booking.owner?.email}
                  </a>
                </div>
                {booking.owner?.phone && (
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <a href={`tel:${booking.owner.phone}`} className="font-medium text-gray-900 flex items-center gap-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      {booking.owner.phone}
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {(booking.notes || booking.internal_notes) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-400" />
                  Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {booking.notes && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Customer Notes</p>
                    <p className="text-gray-900">{booking.notes}</p>
                  </div>
                )}
                {booking.internal_notes && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Internal Notes</p>
                    <p className="text-gray-900">{booking.internal_notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Booking Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-400" />
                Booking Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Check-in</span>
                <span className="font-medium">{formatDate(booking.check_in_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Check-out</span>
                <span className="font-medium">{formatDate(booking.check_out_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration</span>
                <span className="font-medium">{numberOfDays} nights</span>
              </div>
              {booking.kennel && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Kennel</span>
                  <span className="font-medium">{booking.kennel.name}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-gray-400" />
                Pricing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {formatCurrency(booking.base_daily_rate)}/night × {numberOfDays}
                </span>
                <span>{formatCurrency(booking.total_base_price)}</span>
              </div>
              
              {/* Addons */}
              {booking.booking_addons && booking.booking_addons.length > 0 && (
                <>
                  <div className="border-t pt-3 mt-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">Add-ons</p>
                    {booking.booking_addons.map((ba: any) => (
                      <div key={ba.id} className="flex justify-between text-sm">
                        <span className="text-gray-600">{ba.addon?.name}</span>
                        <span>{formatCurrency(ba.total_price)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Adjustments */}
              {booking.booking_adjustments && booking.booking_adjustments.length > 0 && (
                <>
                  <div className="border-t pt-3 mt-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">Adjustments</p>
                    {booking.booking_adjustments.map((ba: any) => (
                      <div key={ba.id} className="flex justify-between text-sm">
                        <span className="text-gray-600">{ba.name}</span>
                        <span className={ba.amount < 0 ? 'text-green-600' : ''}>
                          {ba.amount < 0 ? '-' : '+'}{formatCurrency(Math.abs(ba.amount))}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Total */}
              <div className="border-t pt-3 mt-3 flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span className="text-indigo-600">{formatCurrency(booking.total_price)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <BookingActions bookingId={booking.id} currentStatus={booking.status} />
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-medium text-gray-900 capitalize">{value}</p>
    </div>
  )
}
