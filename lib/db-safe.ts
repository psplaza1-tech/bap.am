const withTimeout = async <T>(promise: Promise<T>, ms = 2000): Promise<T> => {
  let timeoutId: NodeJS.Timeout | null = null
  const timeout = new Promise<T>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error('DB timeout')), ms)
  })

  try {
    return await Promise.race([promise, timeout])
  } finally {
    if (timeoutId) clearTimeout(timeoutId)
  }
}

export const safeDbCall = async <T>(
  fn: () => Promise<T>,
  fallback: T,
  timeoutMs = 2000
): Promise<{ data: T; dbDown: boolean }> => {
  try {
    const data = await withTimeout(fn(), timeoutMs)
    return { data, dbDown: false }
  } catch {
    return { data: fallback, dbDown: true }
  }
}
