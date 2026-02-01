'use server'
import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { getDictionary } from '@/lib/dictionary'
import { Locale } from '@/i18n-config'
import { applicationSchema } from '@/lib/validations'
import type { SubmitApplicationState } from '@/lib/types'

export async function submitApplication(_prevState: SubmitApplicationState, formData: FormData): Promise<SubmitApplicationState> {
  const rawData = Object.fromEntries(formData.entries())
  const lang = (formData.get('lang') as string) || 'en'

  // Валидация данных
  const validatedFields = applicationSchema.safeParse(rawData)

  if (!validatedFields.success) {
    return {
      message: 'Ошибка валидации данных',
      errors: validatedFields.error.flatten().fieldErrors,
      status: 'error'
    }
  }

  const data = validatedFields.data

  try {
    await prisma.application.create({
      data: {
        full_name: data.mentor_name,
        email: data.mentor_email,
        college: data.school_name,
        idea: data.idea_desc,
        full_data: JSON.parse(JSON.stringify(rawData)) // Обеспечиваем совместимость с JSON (без File объектов)
      }
    })
    revalidatePath('/admin/applications') // Инвалидируем кеш админки
    
    // Получаем словарь для нужного языка
    const dict = await getDictionary(lang as Locale)
    
    return { message: dict.apply.success_message, status: 'success' }
  } catch (e) {
    console.error('Database error:', e)
    return { message: 'Ошибка базы данных при сохранении заявки', status: 'error' }
  }
}
