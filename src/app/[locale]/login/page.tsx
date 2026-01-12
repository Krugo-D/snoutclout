'use client'

import { useState } from 'react'
import { login } from '@/app/actions/auth'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Dog, AlertCircle } from 'lucide-react'
import {Link} from '@/i18n/routing'
import {useTranslations} from 'next-intl'
import LocaleSwitcher from '@/components/ui/locale-switcher'

export default function LoginPage() {
  const t = useTranslations('login')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)
    
    const result = await login(formData)
    
    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-emerald-50 p-6">
      <div className="absolute top-4 right-4">
        <LocaleSwitcher />
      </div>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
              <Dog className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
              SnoutCloud
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('title')}</h1>
          <p className="text-gray-600">{t('subtitle')}</p>
        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800 font-medium">Demo Access</p>
          <p className="text-sm text-blue-700 mt-1">
            Email: <code className="bg-blue-100 px-1 rounded">test@user.com</code><br/>
            Password: <code className="bg-blue-100 px-1 rounded">0123456789</code>
          </p>
        </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          <form action={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-4 rounded-lg bg-red-50 text-red-700 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <Input
              type="email"
              name="email"
              label={t('email')}
              placeholder="you@example.com"
              required
            />

            <Input
              type="password"
              name="password"
              label={t('password')}
              placeholder="••••••••"
              required
            />

            <Button
              type="submit"
              isLoading={isLoading}
              className="w-full gradient-primary"
            >
              {isLoading ? t('signingIn') : t('signIn')}
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          {t('demoCredentials')}
        </p>
      </div>
    </div>
  )
}
