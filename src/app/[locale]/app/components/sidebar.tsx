'use client'

import {Link, usePathname} from '@/i18n/routing'
import { logout } from '@/app/actions/auth'
import { cn } from '@/lib/utils'
import type { StaffProfileWithTenant } from '@/app/actions/auth'
import LocaleSwitcher from '@/components/ui/locale-switcher'
import {useTranslations, useLocale} from 'next-intl'
import {useEffect} from 'react'
import {
  Dog,
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  CheckCircle,
} from 'lucide-react'
import { useState } from 'react'

interface AdminSidebarProps {
  profile: StaffProfileWithTenant
}

export function AdminSidebar({ profile }: AdminSidebarProps) {
  const t = useTranslations('nav');
  const sidebarT = useTranslations('sidebar');
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const tenant = profile.tenant
  const currentLocale = useLocale()

  // Force re-render when locale changes
  useEffect(() => {
    // This effect will run when locale changes, forcing a re-render
  }, [currentLocale])

  // Recreate nav items when translations change
  const navItems = [
    { href: '/app', label: t('dashboard'), icon: LayoutDashboard },
    { href: '/app/checkin', label: t('checkIn'), icon: CheckCircle },
    { href: '/app/calendar', label: t('calendar'), icon: Calendar },
    { href: '/app/bookings', label: t('bookings'), icon: Dog },
    { href: '/app/customers', label: t('customers'), icon: Users },
    { href: '/app/settings', label: t('settings'), icon: Settings },
  ]

  const handleLogout = async () => {
    await logout()
  }

  return (
    <>
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: tenant.primary_color }}
            >
              <Dog className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-gray-900">{tenant.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 transition-transform lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: tenant.primary_color }}
              >
                <Dog className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{tenant.name}</p>
                <p className="text-xs text-gray-500 capitalize">{profile.role}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || 
                (item.href !== '/app' && pathname.startsWith(item.href))
              
              return (
                <Link
                  key={`${item.href}-${currentLocale}`}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  )}
                  style={isActive ? { backgroundColor: tenant.primary_color } : undefined}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Bottom section */}
          <div className="p-4 border-t border-gray-100 space-y-2">
            <div className="px-4 py-2">
              <LocaleSwitcher />
            </div>
            <Link
              href={`/h/${tenant.slug}`}
              target="_blank"
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <ExternalLink className="w-5 h-5" />
              {sidebarT('viewPublicPage')}
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              {sidebarT('logout')}
            </button>
          </div>

          {/* User info */}
          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-600">
                {profile.first_name?.[0] || profile.role[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {profile.first_name} {profile.last_name}
                </p>
                <p className="text-xs text-gray-500 truncate">{profile.role}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile spacer */}
      <div className="lg:hidden h-14" />
    </>
  )
}
