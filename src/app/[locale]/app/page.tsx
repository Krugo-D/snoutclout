import { getDashboardStats } from '@/app/actions/admin'
import { getBookings } from '@/app/actions/bookings'
import { getStaffProfile } from '@/app/actions/auth'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Badge, getBookingStatusBadge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Dog, Users, Home, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import {Link} from '@/i18n/routing'
import {getTranslations} from 'next-intl/server'

export default async function DashboardPage() {
  const [profile, stats, recentBookings, t] = await Promise.all([
    getStaffProfile(),
    getDashboardStats(),
    getBookings({ startDate: new Date().toISOString().split('T')[0] }),
    getTranslations('dashboard'),
  ])

  if (!profile || !stats) {
    return <div>Loading...</div>
  }

  const today = new Date().toISOString().split('T')[0]
  const upcomingBookings = recentBookings
    .filter(b => b.status !== 'cancelled' && b.status !== 'checked_out')
    .slice(0, 5)

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
          {t('title')}
        </h1>
        <p className="text-gray-600 mt-1">
          {t('welcome', { hotelName: profile.tenant.name })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={t('todayCheckIns')}
          value={stats.todayCheckIns}
          icon={<ArrowDownRight className="w-5 h-5" />}
          color="emerald"
          href="/app/calendar"
        />
        <StatCard
          title={t('todayCheckOuts')}
          value={stats.todayCheckOuts}
          icon={<ArrowUpRight className="w-5 h-5" />}
          color="amber"
          href="/app/calendar"
        />
        <StatCard
          title={t('currentlyStayed')}
          value={stats.currentlyCheckedIn}
          icon={<Dog className="w-5 h-5" />}
          color="indigo"
          href="/app/bookings?status=checked_in"
        />
        <StatCard
          title={t('pendingBookings')}
          value={stats.pendingBookings}
          icon={<Calendar className="w-5 h-5" />}
          color="rose"
          href="/app/bookings?status=pending"
        />
      </div>

      {/* Quick Stats */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="w-5 h-5 text-gray-400" />
              {t('capacityOverview')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">{t('totalKennels')}</span>
                <span className="font-semibold text-gray-900">{stats.totalKennels}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">{t('currentlyOccupied')}</span>
                <span className="font-semibold text-gray-900">{stats.currentlyCheckedIn}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">{t('available')}</span>
                <span className="font-semibold text-emerald-600">
                  {stats.totalKennels - stats.currentlyCheckedIn}
                </span>
              </div>
              <div className="pt-2">
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all"
                    style={{
                      width: `${stats.totalKennels > 0 ? (stats.currentlyCheckedIn / stats.totalKennels) * 100 : 0}%`,
                    }}
                  />
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {t('occupancy', {
                    percentage: stats.totalKennels > 0
                      ? Math.round((stats.currentlyCheckedIn / stats.totalKennels) * 100)
                      : 0
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-gray-400" />
              {t('monthlyOverview')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">{t('bookingsThisMonth')}</span>
                <span className="font-semibold text-gray-900">{stats.totalBookingsThisMonth}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">{t('pendingApproval')}</span>
                <span className="font-semibold text-amber-600">{stats.pendingBookings}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Bookings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t('upcomingBookings')}</CardTitle>
          <Link
            href="/app/bookings"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            {t('viewAll')}
          </Link>
        </CardHeader>
        <CardContent>
          {upcomingBookings.length === 0 ? (
            <p className="text-gray-500 text-center py-8">{t('noUpcomingBookings')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">{t('dog')}</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">{t('owner')}</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">{t('dates')}</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">{t('status')}</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">{t('total')}</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingBookings.map((booking) => {
                    const statusConfig = getBookingStatusBadge(booking.status)
                    return (
                      <tr key={booking.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <Link
                            href={`/app/bookings/${booking.id}`}
                            className="font-medium text-gray-900 hover:text-indigo-600"
                          >
                            {booking.dog?.name}
                          </Link>
                          <p className="text-sm text-gray-500">{booking.dog?.breed || 'Unknown breed'}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-gray-900">
                            {booking.owner?.first_name} {booking.owner?.last_name}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-gray-900">{formatDate(booking.check_in_date)}</p>
                          <p className="text-sm text-gray-500">{t('to')} {formatDate(booking.check_out_date)}</p>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-gray-900">
                          {formatCurrency(booking.total_price)}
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

function StatCard({
  title,
  value,
  icon,
  color,
  href,
}: {
  title: string
  value: number
  icon: React.ReactNode
  color: string
  href: string
}) {
  const colorClasses: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  }

  return (
    <Link href={href}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">{title}</p>
              <p className="text-3xl font-bold text-gray-900">{value}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses[color]}`}>
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
