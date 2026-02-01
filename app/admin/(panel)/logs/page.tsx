import { prisma } from '@/lib/db'
import { format } from 'date-fns'
import { User, Tag, Clock } from 'lucide-react'
import type { AuditLog } from '@prisma/client'
import { getAdminDictionary } from '@/lib/admin-dictionary'

export const revalidate = 0

export default async function AuditLogsPage() {
    const logs: AuditLog[] = await prisma.auditLog.findMany({
        orderBy: { created_at: 'desc' },
        take: 100
    })
    const { dict } = await getAdminDictionary()
    const t = dict?.admin?.logs

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-extrabold text-[#0f172a]">{t?.title || 'Audit Logs'}</h1>
                <p className="text-gray-500 mt-1">{t?.subtitle || 'Track changes in the system'}</p>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t?.columns?.action || 'Action'}</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t?.columns?.entity || 'Entity'}</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t?.columns?.admin || 'Admin'}</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t?.columns?.details || 'Details'}</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">{t?.columns?.date || 'Date'}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">{t?.empty || 'No logs yet'}</td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-gray-50/50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold
                        ${log.action === 'CREATE' ? 'bg-green-100 text-green-700' :
                                                    log.action === 'UPDATE' ? 'bg-blue-100 text-blue-700' :
                                                        log.action === 'DELETE' ? 'bg-red-100 text-red-700' :
                                                            'bg-gray-100 text-gray-700'}`}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                                            <div className="flex items-center gap-2">
                                                <Tag size={14} className="text-gray-400" />
                                                {log.entity}
                                                {log.entity_id && <span className="text-xs text-gray-400">#{log.entity_id}</span>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <User size={14} className="text-gray-400" />
                                                {log.admin_name}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 max-w-md truncate">
                                            {log.details}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Clock size={14} />
                                                {format(new Date(log.created_at), 'dd.MM.yyyy HH:mm')}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
