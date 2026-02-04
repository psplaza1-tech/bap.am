'use server'

import { prisma } from '@/lib/db'
import { revalidatePath, revalidateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { createSession, getSession, logout } from '@/lib/session'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { existsSync } from 'fs'
import { recordAction } from '@/lib/logger'
import { eventSchema, newsSchema, gallerySchema, homeSettingsSchema, aboutPageSchema, contactPageSchema, adminSchema, siteConfigSchema } from '@/lib/validations'
import { fixMojibake } from '@/lib/text-normalize'
import type { LoginActionState, SubmitApplicationState } from '@/lib/types'
import { ADMIN_PERMISSION_LIST, getPresetPermissions, isSuperAdmin, normalizePermissions, type AdminPermission } from '@/lib/admin-permissions'
import { getUploadsRoot } from '@/lib/uploads'

// --- КОНСТАНТЫ ---
const UPLOAD_DIR = 'uploads' // Папка внутри public
const PUBLIC_DIR = 'public'  // Корневая публичная папка
// Next.js 16 requires a cacheLife profile (or "max") for revalidateTag.
const CACHE_PROFILE = 'default'
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024 // 15MB
const ALLOWED_UPLOAD_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])

function sanitizeUploadFolder(folder: string): string {
  const cleaned = (folder || '').toLowerCase().replace(/[^a-z0-9_-]/g, '')
  return cleaned.length > 0 ? cleaned.slice(0, 32) : 'misc'
}

function sniffImageExt(buffer: Buffer): 'jpg' | 'png' | 'webp' | 'gif' | null {
  // JPEG: FF D8 FF
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg'
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png'
  }
  // GIF: GIF87a / GIF89a
  if (
    buffer.length >= 6 &&
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return 'gif'
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return 'webp'
  }
  return null
}

// --- ПОМОЩНИК: УМНАЯ ЛОКАЛЬНАЯ ЗАГРУЗКА ---
/**
 * Загружает файл локально, создавая папки и безопасные имена.
 * Возвращает публичный URL или null в случае ошибки.
 */
async function uploadLocal(file: File, folder: string): Promise<string | null> {
  try {
    // 1. Проверка файла
    if (!file || file.size === 0 || file.name === 'undefined') {
      return null
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return null
    }
    if (file.type && !ALLOWED_UPLOAD_MIME.has(file.type)) {
      return null
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const ext = sniffImageExt(buffer)
    if (!ext) {
      return null
    }

    const safeFolder = sanitizeUploadFolder(folder)

    // 2. Генерация безопасного имени (timestamp + random + очистка имени)
    // Оставляем только латиницу, цифры, точки и дефисы
    const timestamp = Date.now()
    const randomSuffix = Math.round(Math.random() * 1e4)
    const filename = `${timestamp}_${randomSuffix}.${ext}`

    // 3. Абсолютный путь (для работы везде: Windows, Linux, Vercel, Docker)
    // Store uploads in a persistent location (configurable via UPLOADS_ROOT).
    const absoluteFolder = path.join(getUploadsRoot(), safeFolder)

    // 4. Создаем папку рекурсивно, если нет
    if (!existsSync(absoluteFolder)) {
      await mkdir(absoluteFolder, { recursive: true })
    }

    // 5. Записываем файл
    const filePath = path.join(absoluteFolder, filename)
    await writeFile(filePath, buffer)

    if (process.env.NODE_ENV === 'development') {
      console.log(`[Upload] Saved: ${filename}`)
    }

    // 6. Возвращаем URL для браузера (всегда прямые слеши)
    return `/${UPLOAD_DIR}/${safeFolder}/${filename}`
  } catch (error) {
    console.error(`❌ [Upload Error] Folder: ${folder}`, error)
    return null
  }
}

// --- АВТОРИЗАЦИЯ ---

export async function loginAction(_prevState: LoginActionState, formData: FormData): Promise<LoginActionState> {
  try {
    const username = formData.get('username') as string
    const password = formData.get('password') as string

    // Валидация
    if (!username || !password) {
      return { error: 'Логин и пароль обязательны' }
    }

    const admin = await prisma.admin.findUnique({ where: { username } })

    if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
      return { error: 'Неверный логин или пароль' }
    }

    // Создаём сессию
    await createSession(admin.id.toString(), admin.role || 'admin')
    
    // Перенаправляем в админ-панель
    redirect('/admin')
  } catch (error: unknown) {
    // Перехватываем Next.js redirect ошибку и перебрасываем её
    if (error instanceof Error) {
      if (error.message.includes('NEXT_REDIRECT') || error.message.includes('redirect')) {
        throw error
      }
    }

    console.error("❌ Login Error:", error)
    return { error: "Ошибка сервера при входе" }
  }
}

export async function logoutAction() {
  await logout()
  redirect('/admin/login')
}

// --- ЛОКАЛИЗАЦИЯ ---

export async function setAdminLocale(locale: string) {
  const cookieStore = await cookies()
  cookieStore.set('admin_locale', locale, {
    path: '/',
    maxAge: 31536000, // 1 год
    sameSite: 'lax'
  })
}

export async function setAdminLocaleAction(locale: string) {
  await setAdminLocale(locale)
  try {
    revalidatePath('/admin', 'layout')
  } catch {
    revalidatePath('/admin')
  }
}

// --- МИДЖОЦԱՌՈՒՄՆԵՐ (EVENTS) ---

export async function createEvent(formData: FormData) {
  try {
    await requirePermission('manage_events')
    const rawData = {
      title: formData.get('title'),
      event_date: formData.get('date'),
      type: formData.get('type') || 'event'
    }

    const validated = eventSchema.safeParse(rawData)
    if (!validated.success) {
      return { success: false, error: 'Ошибка валидации данных' }
    }

    const event = await prisma.event.create({
      data: validated.data
    })

    await recordAction('CREATE', 'Event', `Создано событие: ${event.title}`, event.id)

    revalidatePath('/')
    revalidatePath('/admin/events')
    revalidateTag('events', CACHE_PROFILE)
    return { success: true }
  } catch (error: unknown) {
    console.error("Create Event Error:", error)
    return { success: false, error: "Ошибка сервера при создании события" }
  }
}

export async function deleteEvent(id: number) {
  try {
    await requirePermission('manage_events')
    const event = await prisma.event.findUnique({ where: { id } })
    if (event) {
      await prisma.event.delete({ where: { id } })
      await recordAction('DELETE', 'Event', `Удалено событие: ${event.title}`, id)
    }
    revalidatePath('/')
    revalidatePath('/admin/events')
    revalidateTag('events', CACHE_PROFILE)
    return { success: true }
  } catch (error) {
    console.error("Delete Event Error:", error)
    return { success: false, error: "Ошибка при удалении" }
  }
}

// --- НОРУТЮННЕР (NEWS) ---

export async function createNews(formData: FormData) {
  try {
    await requirePermission('manage_news')
    const rawData = {
      title_en: formData.get('title_en'),
      content_en: formData.get('content_en'),
      title_hy: formData.get('title_hy'),
      content_hy: formData.get('content_hy'),
      date: formData.get('date'),
      category: formData.get('category'),
    }

    const validated = newsSchema.safeParse({ ...rawData, publish_date: rawData.date, image_url: 'pending' }) // Schema check
    if (!validated.success) {
      return { success: false, error: 'Ошибка валидации данных' }
    }

    const files = formData.getAll('images') as File[]
    const imageUrls: string[] = []
    const uploadPromises = files.map(file => uploadLocal(file, 'news'))
    const results = await Promise.all(uploadPromises)
    results.forEach(url => { if (url) imageUrls.push(url) })

    const news = await prisma.news.create({
      data: {
        title_en: validated.data.title_en,
        content_en: validated.data.content_en,
        title_hy: validated.data.title_hy,
        content_hy: validated.data.content_hy,
        publish_date: validated.data.publish_date,
        category: validated.data.category,
        image_url: JSON.stringify(imageUrls)
      }
    })

    await recordAction('CREATE', 'News', `Создана новость: ${news.title_en}`, news.id)

    revalidatePath('/')
    revalidatePath('/admin/news')
    revalidateTag('news', CACHE_PROFILE)
    return { success: true }
  } catch (error: unknown) {
    console.error("Create News Error:", error)
    return { success: false, error: "Ошибка сервера при создании новости" }
  }
}

export async function updateNews(id: number, formData: FormData) {
  try {
    await requirePermission('manage_news')
    const rawData = {
      title_en: formData.get('title_en'),
      content_en: formData.get('content_en'),
      title_hy: formData.get('title_hy'),
      content_hy: formData.get('content_hy'),
      date: formData.get('date'),
      category: formData.get('category'),
    }

    const validated = newsSchema.safeParse({ ...rawData, publish_date: rawData.date, image_url: 'pending' })
    if (!validated.success) {
      return { success: false, error: 'Ошибка валидации данных' }
    }

    const currentNews = await prisma.news.findUnique({ where: { id } })
    if (!currentNews) return { success: false, error: 'Новость не найдена' }

    let currentImages: string[] = []
    try {
      currentImages = JSON.parse(currentNews.image_url as string || '[]')
    } catch { }

    let keptImages: string[] | null = null
    try {
      const existingImagesRaw = formData.get('existing_images_json')
      if (existingImagesRaw && typeof existingImagesRaw === 'string') {
        const parsed = JSON.parse(existingImagesRaw)
        if (Array.isArray(parsed)) {
          keptImages = parsed.filter((item) => typeof item === 'string' && item.trim().length > 0)
        }
      }
    } catch {
      keptImages = null
    }

    const files = formData.getAll('images') as File[]
    const uploadPromises = files.map(file => uploadLocal(file, 'news'))
    const results = await Promise.all(uploadPromises)
    const newImageUrls: string[] = []
    results.forEach(url => { if (url) newImageUrls.push(url) })

    const finalImages = [...(keptImages ?? currentImages), ...newImageUrls]

    await prisma.news.update({
      where: { id },
      data: {
        title_en: validated.data.title_en,
        content_en: validated.data.content_en,
        title_hy: validated.data.title_hy,
        content_hy: validated.data.content_hy,
        publish_date: validated.data.publish_date,
        category: validated.data.category,
        image_url: JSON.stringify(finalImages)
      }
    })

    await recordAction('UPDATE', 'News', `Обновлена новость: ${validated.data.title_en}`, id)

    revalidatePath('/')
    revalidatePath('/admin/news')
    revalidateTag('news', CACHE_PROFILE)
    return { success: true }
  } catch (error: unknown) {
    console.error("Update News Error:", error)
    return { success: false, error: "Ошибка сервера при обновлении новости" }
  }
}

export async function deleteNews(id: number) {
  try {
    await requirePermission('manage_news')
    const news = await prisma.news.findUnique({ where: { id } })
    if (news) {
      await prisma.news.delete({ where: { id } })
      await recordAction('DELETE', 'News', `Удалена новость: ${news.title_en}`, id)
    }
    revalidatePath('/')
    revalidatePath('/admin/news')
    revalidateTag('news', CACHE_PROFILE)
    return { success: true }
  } catch (error) {
    console.error("Delete News Error:", error)
    return { success: false, error: "Ошибка при удалении" }
  }
}

// --- ТЕСАДАРАН (GALLERY) ---

export async function createGallery(formData: FormData) {
  try {
    await requirePermission('manage_gallery')
    // Безопасное извлечение данных из FormData
    let caption = ''
    let type = 'photo'
    
    try {
      const captionVal = formData.get('caption')
      caption = captionVal ? String(captionVal).trim() : ''
      
      const typeVal = formData.get('type')
      type = typeVal ? String(typeVal).trim() : 'photo'
    } catch (e) {
      console.error('Error extracting form fields:', e)
      return { success: false, error: 'Ошибка при обработке данных формы' }
    }

    const rawData = { caption, type }
    const validated = gallerySchema.safeParse(rawData)
    if (!validated.success) {
      return { success: false, error: 'Ошибка валидации данных' }
    }

    // Безопасное извлечение файлов
    let files: File[] = []
    try {
      files = (formData.getAll('media') as unknown[])
        .filter((f) => f instanceof File && (f as File).size > 0) as File[]
    } catch (e) {
      console.error('Error extracting files:', e)
      return { success: false, error: 'Ошибка при обработке файлов' }
    }
    
    if (!files || files.length === 0) {
      return { success: false, error: 'Пожалуйста, выберите файлы' }
    }

    const mediaItems: { type: string, url: string }[] = []
    let mainType = validated.data.type || 'photo'

    const uploadPromises = files.map(async (file) => {
      try {
        if (!file || file.size === 0) return null
        
        const url = await uploadLocal(file, 'gallery')
        if (!url) return null

        const isVideo = file.type.startsWith('video') || /\.(mp4|mov|avi|webm)$/i.test(file.name)
        return { url, type: isVideo ? 'video' : 'photo' }
      } catch (e) {
        console.error(`Error uploading file ${file.name}:`, e)
        return null
      }
    })

    const results = await Promise.all(uploadPromises)
    results.forEach(item => { if (item) mediaItems.push(item) })

    if (mediaItems.length === 0) {
      return { success: false, error: 'Не удалось загрузить файлы' }
    }

    // Если смешанный тип
    const hasVideo = mediaItems.some(m => m.type === 'video')
    const hasPhoto = mediaItems.some(m => m.type === 'photo')
    if (hasVideo && hasPhoto) mainType = 'mixed'

    const entry = await prisma.gallery.create({
      data: {
        caption: validated.data.caption,
        type: mainType,
        media_url: mediaItems
      }
    })

    await recordAction('CREATE', 'Gallery', `Добавлен альбом: ${entry.caption}`, entry.id)

    revalidatePath('/')
    revalidatePath('/admin/gallery')
    revalidateTag('gallery', CACHE_PROFILE)
    return { success: true }
  } catch (error: unknown) {
    console.error("Create Gallery Error:", error)
    const errorMsg = error instanceof Error ? error.message : 'Неизвестная ошибка'
    return { success: false, error: `Ошибка сервера: ${errorMsg}` }
  }
}

export async function deleteGallery(id: number) {
  try {
    await requirePermission('manage_gallery')
    await prisma.gallery.delete({ where: { id } })
    revalidatePath('/')
    revalidatePath('/admin/gallery')
    revalidateTag('gallery', CACHE_PROFILE)
    return { success: true }
  } catch {
    return { success: false }
  }
}

// --- ЗАЯВКИ (APPLICATIONS) ---

export async function updateApplicationStatus(id: number, status: string) {
  try {
    await requirePermission('manage_applications')
    const app = await prisma.application.update({
      where: { id },
      data: { status }
    })
    await recordAction('UPDATE', 'Application', `Изменен статус заявки (${app.full_name}) на: ${status}`, id)
    revalidatePath('/admin/applications')
    return { success: true }
  } catch (error) {
    console.error("Update Status Error:", error)
    return { success: false, error: "Ошибка обновления статуса" }
  }
}

export async function submitApplication(_prevState: SubmitApplicationState, formData: FormData): Promise<SubmitApplicationState> {
  const rawData = Object.fromEntries(formData.entries())

  try {
    await prisma.application.create({
      data: {
        full_name: rawData.mentor_name as string,
        email: rawData.mentor_email as string,
        college: rawData.school_name as string,
        idea: rawData.idea_desc as string,
        full_data: JSON.parse(JSON.stringify(rawData)),
        status: 'pending'
      }
    })
    // Возвращаем сообщение для клиента
    return { message: 'Հայտը հաջողությամբ ուղարկվեց:', status: 'success' }
  } catch (error) {
    console.error("App Submit Error:", error)
    return { message: 'Տեղի ունեցավ սխալ:', status: 'error' }
  }
}

// --- НАСТРОЙКИ САЙТА (SETTINGS) ---

export async function uploadSliderImage(formData: FormData) {
  try {
    await requirePermission('manage_settings')
    const file = formData.get('file') as File
    const url = await uploadLocal(file, 'slider')
    return url // Возвращаем строку URL или null
  } catch (error) {
    console.error("Slider Upload Error:", error)
    return null
  }
}

export async function uploadHeroCardLogo(formData: FormData) {
  try {
    await requirePermission('manage_settings')
    const file = formData.get('file') as File
    const url = await uploadLocal(file, 'hero-card')
    return url
  } catch (error) {
    console.error("Hero Card Logo Upload Error:", error)
    return null
  }
}

// --- ADMIN PERMISSIONS ---

async function getCurrentAdmin() {
  const session = await getSession()
  if (!session?.userId) return null
  const adminId = Number(session.userId)
  if (!Number.isFinite(adminId)) return null
  return prisma.admin.findUnique({ where: { id: adminId } })
}

function getAdminPermissions(admin: { role: string; permissions: unknown } | null) {
  if (!admin) return []
  if (isSuperAdmin(admin.role)) return [...ADMIN_PERMISSION_LIST]
  return normalizePermissions(admin.permissions)
}

async function requirePermission(permission: AdminPermission) {
  const admin = await getCurrentAdmin()
  if (!admin) throw new Error('Unauthorized')
  if (isSuperAdmin(admin.role)) return admin
  const perms = getAdminPermissions(admin)
  if (!perms.includes(permission)) {
    throw new Error('Forbidden')
  }
  return admin
}

export async function uploadSiteLogo(formData: FormData) {
  try {
    await requirePermission('manage_settings')
    const file = formData.get('file') as File
    const url = await uploadLocal(file, 'logo')
    return url
  } catch (error) {
    console.error("Logo Upload Error:", error)
    return null
  }
}

export async function updateHomeSettings(formData: FormData) {
  try {
    await requirePermission('manage_settings')
    const rawData = Object.fromEntries(formData.entries())
    
    let sliderImages: unknown = []
    try {
      const sliderImagesJson = rawData.slider_images_json as string || '[]'
      sliderImages = JSON.parse(sliderImagesJson)
      console.log('✅ [Settings] Parsed slider images:', Array.isArray(sliderImages) ? `${(sliderImages as Array<unknown>).length} images` : 'invalid format')
    } catch (parseError) {
      console.error('❌ [Settings] Failed to parse slider_images_json:', parseError)
      sliderImages = []
    }

    const validateData = {
      ...rawData,
      slider_images: sliderImages
    }

    const validated = homeSettingsSchema.safeParse(validateData)

    if (!validated.success) {
      console.error('❌ [Settings] Validation failed:', validated.error.issues)
      return { success: false, error: 'Ошибка валидации настроек' }
    }

    const current = await prisma.homeSettings.findFirst()
    const data = validated.data

    if (current) {
      await prisma.homeSettings.update({ where: { id: current.id }, data })
      console.log('✅ [Settings] Updated existing record')
    } else {
      await prisma.homeSettings.create({ data })
      console.log('✅ [Settings] Created new record')
    }

    await recordAction('UPDATE', 'Settings', 'Обновлены настройки главной страницы')

    // Force revalidation on the relevant paths (use simple path strings)
    try {
      revalidatePath('/')
      revalidatePath('/admin/settings')
      revalidatePath('/en')
      revalidatePath('/hy')
      revalidateTag('home-settings', CACHE_PROFILE)
      console.log('✅ [Settings] Cache revalidated')
    } catch (rvError) {
      console.warn('⚠️ [Settings] revalidatePath failed:', rvError)
    }
    
    return { success: true }
  } catch (error: unknown) {
    console.error("❌ Settings Update Error:", error instanceof Error ? error.message : String(error))
    return { success: false, error: "Ошибка при сохранении настроек" }
  }
}

// --- ABOUT PAGE ---

function normalizeAboutForm(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries())
  return Object.fromEntries(
    Object.entries(rawData).map(([key, value]) => [
      key,
      typeof value === 'string' ? fixMojibake(value.trim()) : ''
    ])
  )
}

async function upsertAbout(status: 'draft' | 'published', data: ReturnType<typeof aboutPageSchema.parse>) {
  const base = { ...data, status }
  if (status === 'published') {
    return prisma.aboutPage.upsert({
      where: { status },
      create: { ...base, published_at: new Date() },
      update: { ...data, published_at: new Date() }
    })
  }
  return prisma.aboutPage.upsert({
    where: { status },
    create: base,
    update: data
  })
}

export async function saveAboutDraft(formData: FormData) {
  try {
    await requirePermission('manage_pages')
    const normalized = normalizeAboutForm(formData)
    const validated = aboutPageSchema.safeParse(normalized)
    if (!validated.success) {
      console.error('❌ [About] Validation failed:', validated.error.issues)
      return { success: false, error: 'Ошибка валидации About Us' }
    }

    await upsertAbout('draft', validated.data)

    await recordAction('UPDATE', 'Settings', 'Обновлен черновик About Us')

    try {
      revalidatePath('/admin/about')
    } catch (rvError) {
      console.warn('⚠️ [About] revalidatePath failed:', rvError)
    }

    return { success: true }
  } catch (error: unknown) {
    console.error('❌ About Update Error:', error instanceof Error ? error.message : String(error))
    return { success: false, error: 'Ошибка сохранения About Us' }
  }
}

export async function publishAboutPage(formData: FormData) {
  try {
    await requirePermission('manage_pages')
    const normalized = normalizeAboutForm(formData)
    const validated = aboutPageSchema.safeParse(normalized)
    if (!validated.success) {
      console.error('❌ [About Publish] Validation failed:', validated.error.issues)
      return { success: false, error: 'Ошибка валидации About Us' }
    }

    await upsertAbout('draft', validated.data)
    await upsertAbout('published', validated.data)

    await recordAction('UPDATE', 'Settings', 'Опубликована страница About Us')

    try {
      revalidatePath('/admin/about')
      revalidatePath('/en/about')
      revalidatePath('/hy/about')
    } catch (rvError) {
      console.warn('⚠️ [About Publish] revalidatePath failed:', rvError)
    }

    return { success: true }
  } catch (error: unknown) {
    console.error('❌ About Publish Error:', error instanceof Error ? error.message : String(error))
    return { success: false, error: 'Ошибка публикации About Us' }
  }
}

// --- CONTACT PAGE ---

function normalizeContactForm(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries())
  return Object.fromEntries(
    Object.entries(rawData).map(([key, value]) => [
      key,
      typeof value === 'string' ? fixMojibake(value.trim()) : ''
    ])
  )
}

async function upsertContact(status: 'draft' | 'published', data: ReturnType<typeof contactPageSchema.parse>) {
  const base = { ...data, status }
  if (status === 'published') {
    return prisma.contactPage.upsert({
      where: { status },
      create: { ...base, published_at: new Date() },
      update: { ...data, published_at: new Date() }
    })
  }
  return prisma.contactPage.upsert({
    where: { status },
    create: base,
    update: data
  })
}

export async function saveContactDraft(formData: FormData) {
  try {
    await requirePermission('manage_pages')
    const normalized = normalizeContactForm(formData)
    const validated = contactPageSchema.safeParse(normalized)
    if (!validated.success) {
      console.error('[Contact] Validation failed:', validated.error.issues)
      return { success: false, error: 'Contact validation error' }
    }

    await upsertContact('draft', validated.data)
    await recordAction('UPDATE', 'Settings', 'Updated Contact draft')

    try {
      revalidatePath('/admin/contact')
    } catch (rvError) {
      console.warn('[Contact] revalidatePath failed:', rvError)
    }

    return { success: true }
  } catch (error: unknown) {
    console.error('Contact Update Error:', error instanceof Error ? error.message : String(error))
    return { success: false, error: 'Contact save failed' }
  }
}

export async function publishContactPage(formData: FormData) {
  try {
    await requirePermission('manage_pages')
    const normalized = normalizeContactForm(formData)
    const validated = contactPageSchema.safeParse(normalized)
    if (!validated.success) {
      console.error('[Contact Publish] Validation failed:', validated.error.issues)
      return { success: false, error: 'Contact validation error' }
    }

    await upsertContact('draft', validated.data)
    await upsertContact('published', validated.data)
    await recordAction('UPDATE', 'Settings', 'Published Contact page')

    try {
      revalidatePath('/admin/contact')
      revalidatePath('/en/contact')
      revalidatePath('/hy/contact')
    } catch (rvError) {
      console.warn('[Contact Publish] revalidatePath failed:', rvError)
    }

    return { success: true }
  } catch (error: unknown) {
    console.error('Contact Publish Error:', error instanceof Error ? error.message : String(error))
    return { success: false, error: 'Contact publish failed' }
  }
}

// --- НОВЫЕ: КОНФИГУРАЦИЯ САЙТА ---

export async function updateSiteConfig(formData: FormData) {
  try {
    await requirePermission('manage_settings')
    const social_links = {
      facebook: (formData.get('facebook') ?? '').toString(),
      instagram: (formData.get('instagram') ?? '').toString(),
      linkedin: (formData.get('linkedin') ?? '').toString()
    }

    let logoUrls: string[] = []
    try {
      const rawLogoUrls = formData.get('logo_urls_json')
      if (typeof rawLogoUrls === 'string' && rawLogoUrls.trim().length > 0) {
        const parsed = JSON.parse(rawLogoUrls)
        if (Array.isArray(parsed)) {
          logoUrls = parsed.filter((item) => typeof item === 'string' && item.trim().length > 0).slice(0, 3)
        }
      }
    } catch {
      logoUrls = []
    }

    let navbarConfig: unknown = undefined
    let footerConfig: unknown = undefined
    try {
      const rawNavbar = formData.get('navbar_config_json')
      if (typeof rawNavbar === 'string' && rawNavbar.trim().length > 0) {
        navbarConfig = JSON.parse(rawNavbar)
      }
    } catch {
      navbarConfig = undefined
    }
    if (navbarConfig === null) navbarConfig = undefined
    try {
      const rawFooter = formData.get('footer_config_json')
      if (typeof rawFooter === 'string' && rawFooter.trim().length > 0) {
        footerConfig = JSON.parse(rawFooter)
      }
    } catch {
      footerConfig = undefined
    }
    if (footerConfig === null) footerConfig = undefined

    const rawData = {
      site_name: (formData.get('site_name') ?? '').toString(),
      logo_url: (formData.get('logo_url') ?? '').toString(),
      logo_urls: logoUrls.length > 0 ? logoUrls : undefined,
      navbar_config: navbarConfig,
      footer_config: footerConfig,
      contact_email: (formData.get('contact_email') ?? '').toString(),
      analytics_id: (formData.get('analytics_id') ?? '').toString(),
      is_maintenance: formData.get('is_maintenance') === 'true',
      social_links
    }

    if ((!rawData.logo_url || rawData.logo_url.trim().length === 0) && logoUrls.length > 0) {
      rawData.logo_url = logoUrls[0]
    }

    const validated = siteConfigSchema.safeParse(rawData)
    if (!validated.success) return { success: false, error: 'Ошибка валидации конфига' }

    const current = await prisma.siteConfig.findFirst()
    if (current) {
      await prisma.siteConfig.update({ where: { id: current.id }, data: validated.data })
    } else {
      await prisma.siteConfig.create({ data: validated.data })
    }

    await recordAction('UPDATE', 'Config', 'Обновлена глобальная конфигурация сайта')
    revalidatePath('/')
    revalidatePath('/en')
    revalidatePath('/hy')
    revalidateTag('site-config', CACHE_PROFILE)
    return { success: true }
  } catch {
    return { success: false, error: 'Ошибка сервера' }
  }
}

// --- НОВЫЕ: УПРАВЛЕНИЕ АДМИНАМИ ---

export async function createAdmin(formData: FormData) {
  try {
    await requirePermission('manage_users')
    const username = formData.get('username') as string
    const password = formData.get('password') as string
    const role = (formData.get('role') as string) || 'news_creator'
    let permissionsInput = formData.getAll('permissions').map((value) => value.toString())
    if (permissionsInput.length === 0) {
      permissionsInput = getPresetPermissions(role)
    }
    const permissions = normalizePermissions(permissionsInput)
    const avatarFile = formData.get('avatar') as File
    let avatarUrl = ''
    if (avatarFile && avatarFile.size > 0) {
      avatarUrl = (await uploadLocal(avatarFile, 'avatars')) || ''
    }

    const validated = adminSchema.safeParse({ username, password })
    if (!validated.success) return { success: false, error: 'Invalid data' }

    const password_hash = bcrypt.hashSync(password, 10)
    const admin = await prisma.admin.create({
      data: {
        username,
        password_hash,
        role,
        permissions: isSuperAdmin(role) ? ADMIN_PERMISSION_LIST : permissions,
        avatar_url: avatarUrl
      }
    })

    await recordAction('CREATE', 'Admin', `Created admin: ${username}`, admin.id)
    revalidatePath('/admin/users')
    return { success: true }
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'code' in error) {
      const prismaCode = (error as { code?: string }).code
      if (prismaCode === 'P2002') {
        return { success: false, error: 'Username already exists' }
      }
    }
    if (error instanceof Error) {
      if (error.message === 'Forbidden') {
        return { success: false, error: 'Access denied' }
      }
      if (error.message === 'Unauthorized') {
        return { success: false, error: 'Not authenticated' }
      }
    }
    console.error('Create Admin Error:', error)
    return { success: false, error: 'Create failed' }
  }
}

export async function deleteAdmin(id: number) {
  try {
    const currentAdmin = await requirePermission('manage_users')
    const admin = await prisma.admin.findUnique({ where: { id } })
    if (admin) {
      if (isSuperAdmin(admin.role) && !isSuperAdmin(currentAdmin.role)) {
        return { success: false, error: 'Insufficient permissions' }
      }
      await prisma.admin.delete({ where: { id } })
      await recordAction('DELETE', 'Admin', `Deleted admin: ${admin.username}`, id)
    }
    revalidatePath('/admin/users')
    return { success: true }
  } catch (error: unknown) {
    console.error('Delete Admin Error:', error)
    return { success: false }
  }
}

export async function updateAdminUser(formData: FormData) {
  try {
    const currentAdmin = await requirePermission('manage_users')
    const idRaw = formData.get('id')
    const id = typeof idRaw === 'string' ? Number(idRaw) : Number.NaN
    if (!Number.isFinite(id)) {
      return { success: false, error: 'Invalid user id' }
    }

    const target = await prisma.admin.findUnique({ where: { id } })
    if (!target) {
      return { success: false, error: 'User not found' }
    }

    if (isSuperAdmin(target.role) && !isSuperAdmin(currentAdmin.role)) {
      return { success: false, error: 'Insufficient permissions' }
    }

    const role = (formData.get('role') as string) || target.role
    const permissionsInput = formData.getAll('permissions').map((value) => value.toString())
    const permissions = isSuperAdmin(role) ? ADMIN_PERMISSION_LIST : normalizePermissions(permissionsInput)

    const avatarFile = formData.get('avatar') as File
    let avatarUrl = target.avatar_url
    if (avatarFile && avatarFile.size > 0) {
      const uploaded = await uploadLocal(avatarFile, 'avatars')
      if (uploaded) avatarUrl = uploaded
    }

    await prisma.admin.update({
      where: { id },
      data: {
        role,
        permissions,
        avatar_url: avatarUrl
      }
    })

    await recordAction('UPDATE', 'Admin', `Updated admin: ${target.username}`, id)
    revalidatePath('/admin/users')
    return { success: true }
  } catch (error: unknown) {
    console.error('Update Admin Error:', error)
    return { success: false, error: 'Update failed' }
  }
}
