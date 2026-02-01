export function fixMojibake(value: string): string {
  if (!value) return value
  // Heuristic: common UTF-8->Latin1 mojibake markers (escaped to keep ASCII)
  const mojibakePattern = /[\u00C2\u00C3\u00D0\u00D1\u00D2\u00D4\u00D5\u00D6]/
  if (!mojibakePattern.test(value)) return value
  try {
    const decoded = Buffer.from(value, 'latin1').toString('utf8')
    // Only accept the fix if we get Armenian characters back.
    if (/[\u0530-\u058F]/.test(decoded)) return decoded
    return value
  } catch {
    return value
  }
}

export function normalizeRecordStrings<T extends Record<string, unknown>>(obj: T): T {
  const entries = Object.entries(obj).map(([key, val]) => {
    if (typeof val === 'string') return [key, fixMojibake(val)]
    return [key, val]
  })
  return Object.fromEntries(entries) as T
}
