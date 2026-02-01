'use client'

import { useState } from 'react'
import { AlertTriangle, ChevronDown } from 'lucide-react'

interface ImageDebuggerProps {
  url: string | null | undefined
  itemId?: number | string
  itemName?: string
}

/**
 * Development helper for debugging image loading issues
 * Shows detailed info about image URLs and why they might fail
 */
export default function ImageDebugger({
  url,
  itemId,
  itemName
}: ImageDebuggerProps) {
  const [isOpen, setIsOpen] = useState(false)

  if (!url) return null

  const urlString = typeof url === 'string' ? url.trim() : ''
  if (!urlString) return null

  const analysis = {
    isHttp: urlString.startsWith('http'),
    isRelative: urlString.startsWith('/'),
    isBlob: urlString.startsWith('blob:'),
    isDataUrl: urlString.startsWith('data:'),
    length: urlString.length,
    hasProtocol: urlString.includes('://'),
    hasExtension: /\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/i.test(urlString),
    isCorsLikely: !urlString.startsWith('/') && !urlString.startsWith('blob:') && !urlString.startsWith('data:'),
  }

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mt-2 text-xs font-mono">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-800 font-bold"
      >
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        <AlertTriangle size={14} className="text-amber-500" />
        Image Debug Info
      </button>

      {isOpen && (
        <div className="mt-3 space-y-2 text-slate-600">
          {itemId && <div>ID: <span className="text-blue-600">{itemId}</span></div>}
          {itemName && <div>Name: <span className="text-blue-600">{itemName}</span></div>}
          
          <div className="bg-white p-2 rounded border border-slate-200 break-all">
            URL: <span className="text-blue-600">{urlString}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>HTTP: {analysis.isHttp ? '✓' : '✗'}</div>
            <div>Relative: {analysis.isRelative ? '✓' : '✗'}</div>
            <div>Blob: {analysis.isBlob ? '✓' : '✗'}</div>
            <div>DataURL: {analysis.isDataUrl ? '✓' : '✗'}</div>
            <div>Protocol: {analysis.hasProtocol ? '✓' : '✗'}</div>
            <div>Extension: {analysis.hasExtension ? '✓' : '✗'}</div>
            <div>CORS: {analysis.isCorsLikely ? '⚠' : '✓'}</div>
            <div>Length: {analysis.length} chars</div>
          </div>

          {analysis.isCorsLikely && (
            <div className="bg-amber-50 border border-amber-200 p-2 rounded text-amber-700">
              ⚠ Warning: This URL might fail due to CORS policy
            </div>
          )}
        </div>
      )}
    </div>
  )
}
