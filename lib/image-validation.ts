/**
 * Image Validation & Debugging Utilities
 * Comprehensive tools for image URL validation and error detection
 */

export interface ImageValidationResult {
  isValid: boolean
  url: string | null
  errors: string[]
  warnings: string[]
  metadata: {
    isLocal: boolean
    isRemote: boolean
    hasExtension: boolean
    extension: string | null
    estimatedSize: string
  }
}

/**
 * Comprehensive validation of image URLs
 * Used by RobustImage and admin components
 */
export function validateImageUrl(url: unknown): ImageValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  let normalizedUrl: string | null = null

  // Type checking
  if (typeof url !== 'string') {
    if (url === null || url === undefined) {
      return {
        isValid: false,
        url: null,
        errors: ['No URL provided'],
        warnings: [],
        metadata: {
          isLocal: false,
          isRemote: false,
          hasExtension: false,
          extension: null,
          estimatedSize: '0'
        }
      }
    }
    errors.push(`Invalid URL type: ${typeof url}`)
    return {
      isValid: false,
      url: null,
      errors,
      warnings,
      metadata: {
        isLocal: false,
        isRemote: false,
        hasExtension: false,
        extension: null,
        estimatedSize: '0'
      }
    }
  }

  // Trim and validate
  normalizedUrl = url.trim()
  if (!normalizedUrl) {
    errors.push('URL is empty or whitespace only')
    return {
      isValid: false,
      url: null,
      errors,
      warnings,
      metadata: {
        isLocal: false,
        isRemote: false,
        hasExtension: false,
        extension: null,
        estimatedSize: '0'
      }
    }
  }

  // Add leading slash for relative paths
  if (!normalizedUrl.startsWith('http') && !normalizedUrl.startsWith('/')) {
    normalizedUrl = `/${normalizedUrl}`
    warnings.push('Added leading slash to relative path')
  }

  // Validate HTTP(S) URLs
  if (normalizedUrl.startsWith('http')) {
    try {
      new URL(normalizedUrl)
    } catch (e) {
      errors.push(`Invalid URL format: ${e}`)
      return {
        isValid: false,
        url: null,
        errors,
        warnings,
        metadata: {
          isLocal: false,
          isRemote: false,
          hasExtension: false,
          extension: null,
          estimatedSize: '0'
        }
      }
    }
  }

  // Extract extension
  const urlWithoutQuery = normalizedUrl.split('?')[0]
  const parts = urlWithoutQuery.split('.')
  const extension = parts.length > 1 ? parts[parts.length - 1].toLowerCase() : null

  // Validate extension
  const validExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'avif', 'apng']
  if (!extension) {
    warnings.push('No file extension detected')
  } else if (!validExtensions.includes(extension)) {
    errors.push(`Unsupported image format: .${extension}`)
  }

  // Check for common issues
  if (normalizedUrl.includes('undefined')) {
    errors.push('URL contains "undefined"')
  }
  if (normalizedUrl.includes('null')) {
    warnings.push('URL contains "null"')
  }
  if (normalizedUrl.length > 2048) {
    warnings.push('URL is very long (>2048 chars) - may cause issues')
  }

  // Estimate size from URL length
  const estimatedSize = normalizedUrl.length > 500 ? 'data-url' : 'normal'

  return {
    isValid: errors.length === 0,
    url: normalizedUrl,
    errors,
    warnings,
    metadata: {
      isLocal: normalizedUrl.startsWith('/'),
      isRemote: normalizedUrl.startsWith('http'),
      hasExtension: extension !== null,
      extension,
      estimatedSize
    }
  }
}

/**
 * Batch validate multiple image URLs
 */
export function validateImageUrls(urls: (string | null | undefined)[]): Map<string, ImageValidationResult> {
  const results = new Map<string, ImageValidationResult>()
  
  urls.forEach((url, index) => {
    const key = `image_${index}`
    results.set(key, validateImageUrl(url))
  })
  
  return results
}

/**
 * Safe URL normalization with fallback
 */
export function normalizeImageUrl(url: string | null | undefined): string | null {
  const validation = validateImageUrl(url)
  
  if (validation.isValid && validation.url) {
    return validation.url
  }
  
  return null
}

/**
 * Generate debug report for images
 */
export function generateImageDebugReport(urls: (string | null | undefined)[]): string {
  const results = validateImageUrls(urls)
  let report = `\n📋 IMAGE VALIDATION REPORT\n`
  report += `Generated: ${new Date().toISOString()}\n`
  report += `Total URLs: ${urls.length}\n\n`

  let validCount = 0
  let errorCount = 0

  results.forEach((result, key) => {
    if (result.isValid) {
      validCount++
      report += `✅ ${key}: VALID\n`
      report += `   URL: ${result.url}\n`
    } else {
      errorCount++
      report += `❌ ${key}: INVALID\n`
      report += `   Errors: ${result.errors.join(', ')}\n`
    }

    if (result.warnings.length > 0) {
      report += `   Warnings: ${result.warnings.join(', ')}\n`
    }

    report += '\n'
  })

  report += `\n📊 Summary: ${validCount} valid, ${errorCount} invalid\n`
  return report
}
