'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AlertTriangle, ImageIcon, Loader2 } from 'lucide-react'

interface RobustImageProps {
  src: string | null | undefined
  alt: string
  fill?: boolean
  className?: string
  sizes?: string
  priority?: boolean
  onError?: () => void
}

/**
 * Robust Image Component with comprehensive error handling
 * - Validates URL format and accessibility
 * - Handles CORS and missing images gracefully
 * - Shows meaningful fallbacks with error details
 * - Logs errors for debugging
 * - Supports local files and remote URLs
 */
export default function RobustImage({
  src,
  alt,
  fill = false,
  className = '',
  sizes = '(max-width: 768px) 100vw, 300px',
  priority = false,
  onError
}: RobustImageProps) {
  const validation = normalizeImageSource(src)

  if (validation.isEmpty) {
    return (
      <div className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 ${fill ? 'w-full h-full' : 'w-full h-48'} ${className}`}>
        <ImageIcon size={40} className="mb-2 opacity-50" />
        <span className="text-xs font-medium">No Image</span>
      </div>
    )
  }

  if (!validation.finalSrc) {
    return (
      <div className={`flex flex-col items-center justify-center bg-red-50 border-2 border-red-200 text-red-500 ${fill ? 'w-full h-full' : 'w-full h-48'} ${className}`} title={`Error: ${validation.errorReason ?? 'Unknown error'}`}>
        <AlertTriangle size={40} className="mb-2" />
        <span className="text-xs font-semibold text-center px-2">Image Failed</span>
        <span className="text-[9px] text-red-400 mt-1">{validation.errorReason || 'Unknown error'}</span>
      </div>
    )
  }

  return (
    <RobustImageInner
      key={validation.finalSrc}
      src={validation.finalSrc}
      alt={alt}
      fill={fill}
      className={className}
      sizes={sizes}
      priority={priority}
      onError={onError}
    />
  )
}

type ValidationResult = {
  finalSrc: string | null
  errorReason: string | null
  isEmpty: boolean
}

function normalizeImageSource(src: string | null | undefined): ValidationResult {
  try {
    if (!src || typeof src !== 'string' || src.trim() === '') {
      return { finalSrc: null, errorReason: null, isEmpty: true }
    }

    let normalizedUrl = src.trim()

    if (!normalizedUrl.startsWith('http') && !normalizedUrl.startsWith('/')) {
      normalizedUrl = `/${normalizedUrl}`
    }

    if (normalizedUrl.startsWith('/')) {
      if (!normalizedUrl.includes('uploads') &&
          !normalizedUrl.includes('public') &&
          normalizedUrl.length < 10) {
        return { finalSrc: null, errorReason: 'Invalid local path', isEmpty: false }
      }
    }

    if (normalizedUrl.startsWith('http')) {
      try {
        new URL(normalizedUrl)
      } catch {
        if (process.env.NODE_ENV === 'development') {
          console.error('Invalid URL:', normalizedUrl)
        }
        return { finalSrc: null, errorReason: 'Invalid URL format', isEmpty: false }
      }
    }

    const ext = normalizedUrl.split('?')[0].split('.').pop()?.toLowerCase()
    const validExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'avif']
    if (ext && !validExts.includes(ext)) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Unsupported image format:', ext)
      }
      return { finalSrc: null, errorReason: `Unsupported format: .${ext}`, isEmpty: false }
    }

    return { finalSrc: normalizedUrl, errorReason: null, isEmpty: false }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('RobustImage URL processing error:', error)
    }
    return { finalSrc: null, errorReason: 'Processing error', isEmpty: false }
  }
}

function RobustImageInner({
  src,
  alt,
  fill,
  className,
  sizes,
  priority,
  onError
}: {
  src: string
  alt: string
  fill: boolean
  className: string
  sizes: string
  priority: boolean
  onError?: () => void
}) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [errorReason, setErrorReason] = useState<string>('')

  const containerClass = `relative ${fill ? 'w-full h-full' : 'w-full h-48'} ${className}`

  const handleLoadingComplete = () => {
    setIsLoading(false)
    setHasError(false)
  }

  const handleError = (error: unknown) => {
    setErrorReason('Failed to load image')
    console.error(`Image loading failed: ${src}`, error)
    setIsLoading(false)
    setHasError(true)
    onError?.()
  }

  if (hasError) {
    return (
      <div className={`flex flex-col items-center justify-center bg-red-50 border-2 border-red-200 text-red-500 ${fill ? 'w-full h-full' : 'w-full h-48'} ${className}`} title={`Error: ${errorReason}`}>
        <AlertTriangle size={40} className="mb-2" />
        <span className="text-xs font-semibold text-center px-2">Image Failed</span>
        <span className="text-[9px] text-red-400 mt-1">{errorReason || 'Unknown error'}</span>
      </div>
    )
  }

  return (
    <div className={containerClass}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 text-slate-400 animate-pulse">
          <Loader2 size={32} className="animate-spin opacity-50" />
        </div>
      )}
      <Image
        src={src}
        alt={alt}
        fill={fill}
        className={`${className} ${fill ? 'object-cover' : ''} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity`}
        sizes={sizes}
        priority={priority}
        onLoadingComplete={handleLoadingComplete}
        onError={handleError}
        unoptimized={process.env.NODE_ENV === 'development'}
      />
    </div>
  )
}
