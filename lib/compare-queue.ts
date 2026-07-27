export const COMPARE_QUEUE_KEY = "fplid-compare-queue"

export function readCompareQueue(): number[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(COMPARE_QUEUE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is number => typeof id === "number" && Number.isInteger(id) && id > 0).slice(0, 3)
  } catch {
    return []
  }
}

export function saveCompareQueue(ids: number[]) {
  if (typeof window === "undefined") return
  const unique = [...new Set(ids)].slice(0, 3)
  window.localStorage.setItem(COMPARE_QUEUE_KEY, JSON.stringify(unique))
}

export function clearCompareQueue() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(COMPARE_QUEUE_KEY)
}
