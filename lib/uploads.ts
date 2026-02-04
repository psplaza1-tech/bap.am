import 'server-only'

import path from 'path'

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024 // 15MB

export const ALLOWED_UPLOAD_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

// 1x1 transparent PNG
export const PLACEHOLDER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z/C/HwAFgwJ/l9oS8QAAAABJRU5ErkJggg==',
  'base64'
)

export function getUploadsRoot(): string {
  // For production deployments, set UPLOADS_ROOT to a persistent location,
  // e.g. /var/www/bep-uploads. Defaults to <project>/public/uploads.
  const envRoot = process.env.UPLOADS_ROOT
  if (envRoot && envRoot.trim()) return path.resolve(envRoot.trim())
  return path.join(process.cwd(), 'public', 'uploads')
}

export function sanitizePathSegment(input: string): string {
  const cleaned = (input || '').toLowerCase().replace(/[^a-z0-9._-]/g, '')
  return cleaned.slice(0, 128)
}

export function sanitizeUploadFolder(folder: string): string {
  const cleaned = sanitizePathSegment(folder).replace(/\./g, '')
  return cleaned.length > 0 ? cleaned.slice(0, 32) : 'misc'
}

export function sanitizeUploadFilename(name: string): string {
  // Keep extension; block traversal and weird chars.
  const cleaned = sanitizePathSegment(name)
  return cleaned.length > 0 ? cleaned.slice(0, 128) : ''
}

export function sniffImageExt(buffer: Buffer): 'jpg' | 'png' | 'webp' | 'gif' | null {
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

export function mimeFromExt(ext: string): string {
  switch (ext.toLowerCase()) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg'
    case 'png':
      return 'image/png'
    case 'webp':
      return 'image/webp'
    case 'gif':
      return 'image/gif'
    default:
      return 'application/octet-stream'
  }
}

