import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { i18n } from './i18n-config'
import { match as matchLocale } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'
import { decrypt } from '@/lib/session'

// Функция определения локали
function getLocale(request: NextRequest): string {
  const negotiatorHeaders: Record<string, string> = {}
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value))

  const locales = [...i18n.locales]
  const languages = new Negotiator({ headers: negotiatorHeaders }).languages()

  try {
    return matchLocale(languages, locales, i18n.defaultLocale)
  } catch {
    return i18n.defaultLocale
  }
}

// Функция для проверки IP (опционально, для дополнительной безопасности)
function getClientIp(request: NextRequest): string {
  return request.headers.get('x-forwarded-for') || 
         request.headers.get('x-real-ip') || 
         'unknown'
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // 1. 🔧 ИГНОРИРУЕМ СИСТЕМНЫЕ ФАЙЛЫ И СТАТИКУ
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/uploads') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next()
  }

  // 2. 🛡️ ЗАЩИТА АДМИНКИ (Stealth Mode + Crypto Check)
  if (pathname.startsWith('/admin')) {
    // ✅ РАЗРЕШАЕМ ДОСТУП К СТРАНИЦАМ ЛОГИНА БЕЗ НИКАКИХ ПРОВЕРОК
    // Route group (auth) isn't part of the URL. Redirect legacy paths and allow /admin/login.
    if (pathname === '/admin/auth/login' || pathname === '/admin/(auth)/login') {
      const loginUrl = new URL('/admin/login', request.url)
      loginUrl.search = request.nextUrl.search
      return NextResponse.redirect(loginUrl)
    }

    if (pathname === '/admin/login') {
      return NextResponse.next()
    }

    const hasGatekeeperPass = request.cookies.get('admin_gatekeeper')
    const secretKey = process.env.ADMIN_ACCESS_KEY
    const queryKey = request.nextUrl.searchParams.get('key')
    const clientIp = getClientIp(request)

    // ✅ Если введен валидный секретный ключ -> пускаем и ставим куку
    if (queryKey === secretKey && secretKey) {
      const response = NextResponse.redirect(new URL('/admin/login', request.url))
      response.cookies.set('admin_gatekeeper', 'true', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 60 * 60 * 24 * 30
      })
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔓 [ADMIN] Gatekeeper opened from IP: ${clientIp}`)
      }
      return response
    }

    if (!hasGatekeeperPass) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(`⚠️ [SECURITY] Unauthorized admin access attempt from IP: ${clientIp}`)
      }
      return NextResponse.rewrite(new URL('/404', request.url))
    }

    // 🔐 Проверяем КРИПТОГРАФИЧЕСКУЮ сессию для остальных админ страниц (кроме логина)
    const cookie = request.cookies.get('admin_session')?.value
    const session = await decrypt(cookie)

    // 🚫 Если токен невалиден (подделка или истек) -> на логин
    if (!session?.userId) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    // ✅ Админка валидна, дальше не идем (чтобы не сработала локализация)
    return NextResponse.next()
  }

  // 3. 🌐 ЛОКАЛИЗАЦИЯ (для публичной части)
  const pathnameIsMissingLocale = i18n.locales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  )

  if (pathnameIsMissingLocale) {
    const locale = getLocale(request)
    return NextResponse.redirect(
      new URL(`/${locale}${pathname.startsWith('/') ? '' : '/'}${pathname}`, request.url)
    )
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|uploads|favicon.ico).*)'],
}
