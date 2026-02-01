import type en from '@/dictionaries/en.json'
import type { Prisma } from '@prisma/client'

export type Dictionary = typeof en

// ==========================================
// FORM STATES
// ==========================================
export type SubmitApplicationState = {
  message: string
  status: 'success' | 'error' | ''
  errors?: Record<string, string[]>
}

export type LoginActionState = {
  error?: string
} | null

export type FormState<T = unknown> = {
  message: string
  status: 'success' | 'error' | 'pending' | ''
  errors?: Record<string, string[]>
  data?: T
}

// ==========================================
// ADMIN & AUTH
// ==========================================
export type SessionPayload = {
  userId: string
  role?: string
  expiresAt: Date
}

export type AdminWithoutPassword = Omit<Prisma.AdminGetPayload<true>, 'password_hash'> & {
  id: number
  username: string
}

// ==========================================
// PAGINATION
// ==========================================
export type PaginationParams = {
  page: number
  limit: number
  skip?: number
}

export type PaginatedResponse<T> = {
  data: T[]
  total: number
  page: number
  limit: number
  pages: number
}

// ==========================================
// RESPONSES
// ==========================================
export type ApiResponse<T = unknown> = {
  success: boolean
  message: string
  data?: T
  errors?: Record<string, string[]>
}
