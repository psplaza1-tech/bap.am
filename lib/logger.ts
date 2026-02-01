import { prisma } from './db'
import { getSession } from './session'

// Типы действий с более подробным логированием
type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'ERROR' | 'ACCESS_DENIED'
type AuditEntity = 'News' | 'Event' | 'Application' | 'Gallery' | 'Admin' | 'Settings' | 'Config'

export async function recordAction(
    action: AuditAction,
    entity: AuditEntity,
    details: string,
    entityId?: number,
    adminIdOverride?: number
) {
    try {
        const session = await getSession()

        let adminId = adminIdOverride || 0
        let adminName = 'System'

        if (process.env.NODE_ENV === 'development') {
            try {
                const admin = await prisma.admin.findUnique({
                    where: { id: parseInt(session.userId) }
                })
                if (admin) {
                    adminId = admin.id
                    adminName = admin.username
                }
            } catch (err) {
                console.warn('Could not fetch admin info for logging:', err)
            }
        } else {
            try {
                const admin = await prisma.admin.findUnique({
                    where: { id: parseInt(session.userId) }
                })
                if (admin) {
                    adminId = admin.id
                    adminName = admin.username
                }
            } catch { }
        }

        if (process.env.NODE_ENV === 'development') {
            if (action === 'ERROR') {
                console.error(`🔴 [AUDIT] ${entity}: ${details}`)
            } else if (action === 'DELETE') {
                console.warn(`🟡 [AUDIT] DELETE ${entity}#${entityId}: ${details}`)
            } else {
                console.log(`✅ [AUDIT] ${action} ${entity}: ${details}`)
            }
        }

        // Записываем в БД
        await prisma.auditLog.create({
            data: {
                action,
                entity,
                entity_id: entityId || null,
                admin_id: adminId,
                admin_name: adminName,
                details: details.substring(0, 500) // Лимит на размер текста
            }
        })
    } catch (error) {
        if (process.env.NODE_ENV === 'development') {
            console.error('❌ Failed to record audit log:', error)
        }
    }
}

// Вспомогательные функции для частых операций
export async function logUserAction(action: AuditAction, details: string) {
    await recordAction(action, 'Admin', details)
}

export async function logError(entity: AuditEntity, error: unknown, context?: string) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    await recordAction('ERROR', entity, `${context ? context + ': ' : ''}${errorMessage}`)
}
