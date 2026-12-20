const KEY = 'rivak.recent'

export function getRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function pushRecent(code: string) {
  try {
    const next = [code, ...getRecent().filter((c) => c !== code)].slice(0, 8)
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
}
