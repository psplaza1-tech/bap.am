import { writeFile, mkdir } from 'fs/promises'
import { NextRequest, NextResponse } from 'next/server'
import path from 'path'
import { existsSync } from 'fs'
import crypto from 'crypto'
import { getSession } from '@/lib/session'
import {
  ALLOWED_UPLOAD_MIME,
  MAX_UPLOAD_BYTES,
  getUploadsRoot,
  sanitizeUploadFolder,
  sniffImageExt,
} from '@/lib/uploads'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  const data = await request.formData()
  const file = data.get('file')
  const folderRaw = data.get('folder')
  const folder = sanitizeUploadFolder(typeof folderRaw === 'string' ? folderRaw : 'misc')

  if (!(file instanceof File)) {
    return NextResponse.json({ success: false, error: 'Missing file' }, { status: 400 })
  }

  if (file.size <= 0) {
    return NextResponse.json({ success: false, error: 'Empty file' }, { status: 400 })
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ success: false, error: 'File too large' }, { status: 413 })
  }

  if (file.type && !ALLOWED_UPLOAD_MIME.has(file.type)) {
    return NextResponse.json({ success: false, error: 'Unsupported file type' }, { status: 415 })
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  const ext = sniffImageExt(buffer)
  if (!ext) {
    return NextResponse.json({ success: false, error: 'Invalid image file' }, { status: 415 })
  }

  const filename = `${Date.now()}_${crypto.randomUUID()}.${ext}`
  const uploadDir = path.join(getUploadsRoot(), folder)

  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true })
  }

  const filePath = path.join(uploadDir, filename)
  await writeFile(filePath, buffer)

  if (process.env.NODE_ENV === 'development') {
    console.log(`[Upload] Saved: ${folder}/${filename}`)
  }

  return NextResponse.json({ success: true, url: `/uploads/${folder}/${filename}` })
}
