import { BarChart3, Building2, Calendar, Dog, DollarSign, Shield } from 'lucide-react'
import {Link} from '@/i18n/routing'
import {useTranslations} from 'next-intl'
import LocaleSwitcher from '@/components/ui/locale-switcher'

export default function HomePage() {
  const t = useTranslations('home')
  const navT = useTranslations('nav')

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 glass border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Dog className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
                SnoutCloud
              </span>
            </div>
            <nav className="flex items-center gap-6">
              <LocaleSwitcher />
              <Link
                href="/login"
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                {navT('staffLogin')}
              </Link>
              <Link
                href="/h/elite-pet-hotel"
                className="px-4 py-2 text-sm font-medium text-white rounded-lg gradient-primary hover:opacity-90 transition-opacity"
              >
                {navT('viewDemo')}
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="pt-24">
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              {t('badge')}
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Fraunces, serif' }}>
              {t('titleMain')}
              <br />
              <span className="text-indigo-600">{t('titleAccent')}</span>
            </h1>
            <p className="text-xl text-gray-600 mb-10 leading-relaxed">
              {t('description')}
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link
                href="/h/elite-pet-hotel"
                className="px-8 py-4 text-base font-semibold text-white rounded-xl gradient-primary hover:opacity-90 transition-all shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30"
              >
                {t('exploreDemo')}
              </Link>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Fraunces, serif' }}>
              {t('featuresTitle')}
            </h2>
            <p className="text-lg text-gray-600">
              {t('featuresSubtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Calendar className="w-6 h-6" />}
              title={t('featureCalendarTitle')}
              description={t('featureCalendarDesc')}
              color="indigo"
            />
            <FeatureCard
              icon={<DollarSign className="w-6 h-6" />}
              title={t('featurePricingTitle')}
              description={t('featurePricingDesc')}
              color="emerald"
            />
            <FeatureCard
              icon={<Building2 className="w-6 h-6" />}
              title={t('featureMultiTenantTitle')}
              description={t('featureMultiTenantDesc')}
              color="purple"
            />
            <FeatureCard
              icon={<Dog className="w-6 h-6" />}
              title={t('featureProfilesTitle')}
              description={t('featureProfilesDesc')}
              color="amber"
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6" />}
              title={t('featureSecurityTitle')}
              description={t('featureSecurityDesc')}
              color="rose"
            />
            <FeatureCard
              icon={<BarChart3 className="w-6 h-6" />}
              title={t('featureAnalyticsTitle')}
              description={t('featureAnalyticsDesc')}
              color="cyan"
            />
          </div>
        </section>


        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white/50">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                  <Dog className="w-4 h-4 text-white" />
                </div>
                <span className="font-semibold text-gray-900">SnoutCloud</span>
              </div>
              <p className="text-sm text-gray-500">
                {t('builtWith')}
              </p>
            </div>
          </div>
        </footer>
      </main>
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
  const colorClasses: Record<string, string> = {
    indigo: 'bg-indigo-100 text-indigo-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    purple: 'bg-purple-100 text-purple-600',
    amber: 'bg-amber-100 text-amber-600',
    rose: 'bg-rose-100 text-rose-600',
    cyan: 'bg-cyan-100 text-cyan-600',
  }

  return (
    <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl ${colorClasses[color]} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}

