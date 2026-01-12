import { updateSession } from '@/lib/supabase/middleware'
import createMiddleware from 'next-intl/middleware'
import { type NextRequest, NextResponse } from 'next/server'
import { routing } from './i18n/routing'

const handleI18nRouting = createMiddleware(routing)

export async function middleware(request: NextRequest) {
  // For demo purposes, redirect admin routes back to app
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const url = request.nextUrl.clone()
    url.pathname = '/app'
    return NextResponse.redirect(url)
  }

  // Just handle i18n routing
  const i18nResponse = handleI18nRouting(request)

  return i18nResponse
}

export const config = {
  // Match only internationalized pathnames
  matcher: [
    // Match all pathnames except for
    // - … official metadata files
    // - … static files
    // - … internal Next.js paths
    '/((?!api|_next/static|_next/image|favicon.ico|apple-touch-icon.png|.*\\..*).*)'
  ]
}
