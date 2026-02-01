'use client'

import { useState } from 'react'
import { ChevronDown, Image as ImageIcon, AlertTriangle } from 'lucide-react'
import RobustImage from '@/components/RobustImage'
import { validateImageUrl } from '@/lib/image-validation'

interface NewsImageGalleryProps {
  urls: string[]
  newsTitle: string
  newsId: number
}

/**
 * Gallery component to view all images of a news item
 * Shows validation status and helps debug image issues
 */
export default function NewsImageGallery({
  urls,
  newsTitle,
  newsId
}: NewsImageGalleryProps) {
  const [isOpen, setIsOpen] = useState(false)

  if (!urls || urls.length === 0) {
    return null
  }

  const validatedUrls = urls.map(url => ({
    url,
    validation: validateImageUrl(url)
  }))

  const validCount = validatedUrls.filter(u => u.validation.isValid).length
  const invalidCount = validatedUrls.filter(u => !u.validation.isValid).length

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mt-2 text-xs">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-slate-700 hover:text-slate-900 font-bold w-full"
      >
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        <ImageIcon size={14} />
        Gallery ({urls.length} images)
        {invalidCount > 0 && (
          <span className="ml-auto text-red-500 flex items-center gap-1">
            <AlertTriangle size={12} />
            {invalidCount} issues
          </span>
        )}
      </button>

      {isOpen && (
        <div className="mt-3 space-y-2">
          <div className="grid grid-cols-4 gap-2">
            {validatedUrls.map((item, idx) => (
              <div
                key={idx}
                className="relative group"
                title={item.validation.isValid ? 'OK' : item.validation.errors.join(', ')}
              >
                <div className={`w-full aspect-square rounded border-2 overflow-hidden ${
                  item.validation.isValid
                    ? 'border-green-200 bg-green-50'
                    : 'border-red-200 bg-red-50'
                }`}>
                  {item.validation.isValid ? (
                    <RobustImage
                      src={item.url}
                      alt={`Image ${idx + 1}`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <AlertTriangle size={16} className="text-red-500" />
                    </div>
                  )}
                </div>
                <div className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold bg-white">
                  {idx + 1}
                </div>
              </div>
            ))}
          </div>

          {/* Details */}
          <div className="bg-white rounded border border-slate-200 p-2 space-y-1 text-[10px]">
            <div className="font-bold">News: {newsTitle} (ID: {newsId})</div>
            <div>Valid: <span className="text-green-600 font-bold">{validCount}</span> | Invalid: <span className="text-red-600 font-bold">{invalidCount}</span></div>
            
            {invalidCount > 0 && (
              <div className="bg-red-50 p-2 rounded border border-red-200 space-y-1">
                <div className="font-bold text-red-700">Issues found:</div>
                {validatedUrls
                  .filter(u => !u.validation.isValid)
                  .map((item, idx) => (
                    <div key={idx} className="text-red-600 break-all">
                      <div>🔗 {item.url}</div>
                      <div className="text-red-500">❌ {item.validation.errors.join(', ')}</div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
