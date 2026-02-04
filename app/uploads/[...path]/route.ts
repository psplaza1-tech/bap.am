import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import path from 'path'
import { createReadStream, existsSync } from 'fs'
import { stat } from 'fs/promises'
import { Readable } from 'stream'
import { getUploadsRoot, mimeFromExt, PLACEHOLDER_PNG, sanitizePathSegment } from '@/lib/uploads'

export const runtime = 'nodejs'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: segmentsRaw } = await params
  const segments = Array.isArray(segmentsRaw) ? segmentsRaw : []

  if (segments.length < 2) {
    return new NextResponse(PLACEHOLDER_PNG, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=60',
      },
    })
  }

  // Sanitize each segment to prevent traversal.
  const safeSegments = segments.map((s) => sanitizePathSegment(s)).filter(Boolean)
  if (safeSegments.length !== segments.length) {
    return new NextResponse(PLACEHOLDER_PNG, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=60',
      },
    })
  }

  const uploadRoot = getUploadsRoot()
  const absRoot = path.resolve(uploadRoot)
  const absFile = path.resolve(absRoot, ...safeSegments)

  if (!absFile.startsWith(absRoot + path.sep)) {
    return new NextResponse(PLACEHOLDER_PNG, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=60',
      },
    })
  }

  if (!existsSync(absFile)) {
    return new NextResponse(PLACEHOLDER_PNG, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=60',
      },
    })
  }

  try {
    const st = await stat(absFile)
    if (!st.isFile() || st.size <= 0) {
      return new NextResponse(PLACEHOLDER_PNG, {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=60',
        },
      })
    }

    const ext = (safeSegments[safeSegments.length - 1].split('.').pop() || '').toLowerCase()
    const contentType = mimeFromExt(ext)

    const nodeStream = createReadStream(absFile)
    const webStream = Readable.toWeb(nodeStream) as unknown as ReadableStream

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(st.size),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new NextResponse(PLACEHOLDER_PNG, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=60',
      },
    })
  }
}

