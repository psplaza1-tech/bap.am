import { writeFile, mkdir } from 'fs/promises'
import { NextRequest, NextResponse } from 'next/server'
import path from 'path'
import { getSession } from '@/lib/session'
import { existsSync } from 'fs'
import crypto from 'crypto'

export const runtime = 'nodejs'

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024 // 15MB

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif'
])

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

  // GIF: GIF87a or GIF89a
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

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  const data = await request.formData()
  const file = data.get('file')

  if (!(file instanceof File)) {
    return NextResponse.json({ success: false, error: 'Missing file' }, { status: 400 })
  }

  if (file.size <= 0) {
    return NextResponse.json({ success: false, error: 'Empty file' }, { status: 400 })
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ success: false, error: 'File too large' }, { status: 413 })
  }

  // Client-provided MIME is not trusted, but helps reject obvious bad uploads early.
  if (file.type && !ALLOWED_MIME.has(file.type)) {
    return NextResponse.json({ success: false, error: 'Unsupported file type' }, { status: 415 })
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  const ext = sniffImageExt(buffer)
  if (!ext) {
    return NextResponse.json({ success: false, error: 'Invalid image file' }, { status: 415 })
  }

  const filename = `${Date.now()}_${crypto.randomUUID()}.${ext}`
  const uploadDir = path.join(process.cwd(), 'public', 'uploads')

  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true })
  }

  const filePath = path.join(uploadDir, filename)
  await writeFile(filePath, buffer)

  if (process.env.NODE_ENV === 'development') {
    console.log(`✅ [Upload] Saved: ${filename}`)
  }

  return NextResponse.json({ success: true, url: `/uploads/${filename}` })
}
