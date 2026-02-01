export type AdminPermission =
  | 'manage_users'
  | 'manage_settings'
  | 'manage_news'
  | 'manage_events'
  | 'manage_gallery'
  | 'manage_applications'
  | 'manage_pages'
  | 'view_logs'

export const ADMIN_PERMISSION_LIST: AdminPermission[] = [
  'manage_users',
  'manage_settings',
  'manage_news',
  'manage_events',
  'manage_gallery',
  'manage_applications',
  'manage_pages',
  'view_logs'
]

export const ROLE_PRESETS: Record<string, AdminPermission[]> = {
  super_admin: [...ADMIN_PERMISSION_LIST],
  news_creator: ['manage_news'],
  events_manager: ['manage_events'],
  gallery_manager: ['manage_gallery'],
  applications_manager: ['manage_applications'],
  content_manager: ['manage_pages'],
  settings_manager: ['manage_settings'],
  viewer_logs: ['view_logs']
}

export const normalizePermissions = (value: unknown): AdminPermission[] => {
  if (!Array.isArray(value)) return []
  const allowed = new Set(ADMIN_PERMISSION_LIST)
  return value.filter((item): item is AdminPermission => typeof item === 'string' && allowed.has(item as AdminPermission))
}

export const getPresetPermissions = (role: string | null | undefined): AdminPermission[] => {
  if (!role) return []
  return ROLE_PRESETS[role] ? [...ROLE_PRESETS[role]] : []
}

export const isSuperAdmin = (role?: string | null) => role === 'super_admin'
