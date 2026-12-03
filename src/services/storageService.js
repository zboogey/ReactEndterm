/**
 * The only module allowed to touch localStorage. Components never call it directly —
 * they go through services / store.
 */
const PREFIX = 'goalfolio:'

export const storageService = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw === null ? fallback : JSON.parse(raw)
    } catch {
      return fallback
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      /* quota exceeded or private mode — guest data is best-effort */
    }
  },
  remove(key) {
    localStorage.removeItem(PREFIX + key)
  },
}
