import { notFound } from 'next/navigation'
import {Link} from '@/i18n/routing'
import { getTenantBySlug, getTenantPricing, getTenantKennels } from '@/app/actions/tenants'
import { getHotelSettings } from '@/app/actions/admin'
import { formatCurrency } from '@/lib/utils'
import { Dog, MapPin, Phone, Mail, Clock, ArrowRight, Star, Shield, Heart } from 'lucide-react'
import { BookingModal } from '@/components/BookingModal'
import SimpleLocaleSwitcher from '@/components/ui/simple-locale-switcher'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function HotelPublicPage({ params }: PageProps) {
  const { slug } = await params
  const tenant = await getTenantBySlug(slug)
  
  if (!tenant) {
    notFound()
  }

  const [pricing, kennels, hotelSettings] = await Promise.all([
    getTenantPricing(tenant.id),
    getTenantKennels(tenant.id),
    getHotelSettings(),
  ])

  const totalCapacity = kennels.length

  return (
    <div className="min-h-screen" style={{ 
      ['--hotel-primary' as string]: tenant.primary_color,
      ['--hotel-secondary' as string]: tenant.secondary_color,
    }}>
      {/* Header */}
      <header className="fixed top-0 w-full z-50 glass border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: tenant.primary_color }}
              >
                <Dog className="w-6 h-6 text-white" />
              </div>
              <span className="hidden md:block text-xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
                {tenant.name}
              </span>
            </div>
            <nav className="flex items-center gap-4 md:gap-6">
              <SimpleLocaleSwitcher />
              <div className="hidden md:block">
                <BookingModal
                  tenant={tenant}
                  brackets={pricing.brackets}
                  addons={pricing.addons}
                  adjustments={pricing.adjustments}
                  hotelSettings={hotelSettings}
                />
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-20 relative overflow-hidden bg-gradient-to-br from-gray-50 to-white">
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, ${tenant.primary_color}20 0%, transparent 50%), radial-gradient(circle at 75% 75%, ${tenant.secondary_color}20 0%, transparent 50%)`
        }} />
        <div className="max-w-7xl mx-auto px-6 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div 
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
                style={{ backgroundColor: `${tenant.primary_color}15`, color: tenant.primary_color }}
              >
                <Star className="w-4 h-4 fill-current" />
                Premium Dog Boarding
              </div>
              <h1 className="text-5xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Fraunces, serif' }}>
                {tenant.name}
              </h1>
              <p className="text-xl text-gray-700 mb-8 leading-relaxed">
                {tenant.description || 'Welcome to our dog hotel! We provide premium boarding services with love and care for your furry family members.'}
              </p>
              
              <div className="flex flex-wrap gap-4 mb-8">
                {tenant.address && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <MapPin className="w-5 h-5" style={{ color: tenant.primary_color }} />
                    <span className="font-medium">{tenant.city}, {tenant.state}</span>
                  </div>
                )}
                {tenant.phone && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Phone className="w-5 h-5" style={{ color: tenant.primary_color }} />
                    <span className="font-medium">{tenant.phone}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <BookingModal
                  tenant={tenant}
                  brackets={pricing.brackets}
                  addons={pricing.addons}
                  adjustments={pricing.adjustments}
                  hotelSettings={hotelSettings}
                />
                <a
                  href="#pricing"
                  className="inline-flex items-center gap-2 px-6 py-3 text-gray-900 font-semibold rounded-xl border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all shadow-sm"
                >
                  View Pricing
                </a>
              </div>
            </div>

            <div className="relative">
              <div 
                className="w-full aspect-square rounded-3xl flex items-center justify-center"
                style={{ backgroundColor: `${tenant.primary_color}10` }}
              >
                <Dog className="w-48 h-48" style={{ color: `${tenant.primary_color}30` }} />
              </div>
              <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl shadow-xl p-4 border border-gray-100">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${tenant.secondary_color}15` }}
                  >
                    <Shield className="w-6 h-6" style={{ color: tenant.secondary_color }} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{totalCapacity} Kennels</p>
                    <p className="text-sm text-gray-500">Available</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Shield className="w-6 h-6" />}
              title="Safe & Secure"
              description="24/7 supervision and secure facilities for your peace of mind."
              color={tenant.primary_color}
            />
            <FeatureCard
              icon={<Heart className="w-6 h-6" />}
              title="Loving Care"
              description="Our staff treats every dog like family with personalized attention."
              color={tenant.secondary_color}
            />
            <FeatureCard
              icon={<Clock className="w-6 h-6" />}
              title="Flexible Hours"
              description="Convenient check-in and check-out times to fit your schedule."
              color={tenant.primary_color}
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Fraunces, serif' }}>
              Our Pricing
            </h2>
            <p className="text-lg text-gray-600">
              Pricing based on your dog&apos;s weight class. Add-ons available for extra services.
            </p>
          </div>

          {/* Weight Brackets */}
          <div className="flex flex-wrap justify-center gap-6 mb-12 max-w-6xl mx-auto">
            {pricing.brackets.map((bracket) => (
              <div
                key={bracket.id}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow min-w-[280px] flex-1 max-w-[320px]"
              >
                <h3 className="font-semibold text-gray-900 mb-2">{bracket.name}</h3>
                <p className="text-sm text-gray-500 mb-4">
                  {bracket.min_weight_kg}kg - {bracket.max_weight_kg ? `${bracket.max_weight_kg}kg` : 'No limit'}
                </p>
                <p className="text-3xl font-bold" style={{ color: tenant.primary_color }}>
                  {formatCurrency(bracket.daily_rate)}
                  <span className="text-base font-normal text-gray-500">/night</span>
                </p>
              </div>
            ))}
          </div>

          {/* Add-ons */}
          {pricing.addons.length > 0 && (
            <div className="bg-white rounded-2xl p-8 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">Available Add-ons</h3>
              <div className="flex flex-wrap justify-center gap-4">
                {pricing.addons.map((addon) => (
                  <div
                    key={addon.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-gray-50 min-w-[280px] flex-1 max-w-[400px]"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{addon.name}</p>
                      <p className="text-sm text-gray-500">
                        {addon.addon_type === 'per_day' ? 'Per day' : addon.addon_type === 'per_stay' ? 'Per stay' : 'One-time'}
                      </p>
                    </div>
                    <p className="font-semibold" style={{ color: tenant.primary_color }}>
                      {formatCurrency(addon.price)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Discounts */}
          {pricing.adjustments.filter(a => a.adjustment_type === 'discount').length > 0 && (
            <div className="mt-8 p-6 rounded-2xl" style={{ backgroundColor: `${tenant.secondary_color}10` }}>
              <h3 className="font-semibold text-gray-900 mb-4">Special Discounts</h3>
              <div className="flex flex-wrap gap-4">
                {pricing.adjustments
                  .filter(a => a.adjustment_type === 'discount')
                  .map((adj) => (
                    <div
                      key={adj.id}
                      className="px-4 py-2 bg-white rounded-lg shadow-sm"
                    >
                      <span className="font-medium" style={{ color: tenant.secondary_color }}>
                        {adj.calculation === 'percentage' ? `${adj.value}% off` : formatCurrency(adj.value) + ' off'}
                      </span>
                      <span className="text-gray-600"> - {adj.name}</span>
                      {adj.min_stay_days && (
                        <span className="text-sm text-gray-500"> ({adj.min_stay_days}+ days)</span>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </section>


      {/* Contact */}
      <section className="py-12 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: tenant.primary_color }}
              >
                <Dog className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-gray-900">{tenant.name}</p>
                <p className="text-sm text-gray-500">{tenant.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              {tenant.email && (
                <a href={`mailto:${tenant.email}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
                  <Mail className="w-5 h-5" />
                  {tenant.email}
                </a>
              )}
              {tenant.phone && (
                <a href={`tel:${tenant.phone}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
                  <Phone className="w-5 h-5" />
                  {tenant.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode
  title: string
  description: string
  color: string
}) {
  return (
    <div className="text-center p-6">
      <div 
        className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
        style={{ backgroundColor: `${color}15`, color }}
      >
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}
