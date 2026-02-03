import 'server-only'
import { cookies, headers } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'

// ==========================================
// CONFIGURATION & VALIDATION
// ==========================================
const SECRET_KEY = process.env.AUTH_SECRET
const isBuildPhase = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD

if (!SECRET_KEY && process.env.NODE_ENV === 'production' && !isBuildPhase) {
  throw new Error('❌ AUTH_SECRET is not defined in production environment!')
}

// Минимум 32 символа для production
if (SECRET_KEY && process.env.NODE_ENV === 'production' && SECRET_KEY.length < 32 && !isBuildPhase) {
  throw new Error('❌ AUTH_SECRET должен быть минимум 32 символа!')
}

const KEY = new TextEncoder().encode(
  SECRET_KEY || 'dev-secret-key-do-not-use-in-prod-min32chars-here'
)

async function shouldUseSecureCookies(): Promise<boolean> {
  // In dev we intentionally keep cookies non-secure so localhost/http works.
  if (process.env.NODE_ENV !== 'production') return false

  try {
    // Works behind reverse proxies too.
    const proto = (await headers()).get('x-forwarded-proto') || ''
    return proto === 'https'
  } catch {
    // headers() can throw outside a request context; be conservative.
    return false
  }
}

// ==========================================
// TYPES
// ==========================================
export type SessionPayload = {
  userId: string
  role?: string
  expiresAt: Date
}

// ==========================================
// SESSION MANAGEMENT
// ==========================================

/**
 * 🔐 Зашифровать данные (создать JWT токен)
 */
export async function encrypt(payload: SessionPayload): Promise<string> {
  try {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(KEY)
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Encryption error:', error)
    }
    throw new Error('Failed to create session token')
  }
}

/**
 * 🔓 Расшифровать данные (проверить JWT токен)
 * Возвращает null если токен невалиден или истек
 */
export async function decrypt(session: string | undefined = ''): Promise<SessionPayload | null> {
  if (!session) {
    return null
  }

  try {
    const { payload } = await jwtVerify(session, KEY, {
      algorithms: ['HS256'],
    })
    return payload as unknown as SessionPayload
  } catch (error) {
    // Логируем только для debug в development
    if (process.env.NODE_ENV === 'development') {
      console.debug('Token verification failed:', error instanceof Error ? error.message : 'Unknown error')
    }
    return null // Токен поддельный, истек, или поврежден
  }
}

/**
 * ✅ Создать сессию и установить куку
 */
export async function createSession(userId: string, role?: string): Promise<void> {
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
  const session = await encrypt({ userId, expiresAt, role })

  const cookieStore = await cookies()
  const secure = await shouldUseSecureCookies()

  cookieStore.set('admin_session', session, {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    path: '/',
    maxAge: 24 * 60 * 60,
  })

  if (process.env.NODE_ENV === 'development') {
    console.log(`✅ Session created for user ${userId}`)
  }
}

/**
 * 🔍 Получить текущую сессию
 */
export async function getSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get('admin_session')?.value

    if (!sessionCookie) {
      return null
    }

    const session = await decrypt(sessionCookie)
    
    if (!session?.userId) {
      return null
    }

    return session
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Error retrieving session:', error)
    }
    return null
  }
}

/**
 * 🚪 Выйти из сессии
 */
export async function logout(): Promise<void> {
  try {
    const cookieStore = await cookies()
    cookieStore.delete('admin_session')
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ User logged out')
    }  } catch (error) {
    console.error('❌ Error during logout:', error)
  }
}
