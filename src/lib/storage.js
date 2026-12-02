import { useEffect, useState } from 'react'

/**
 * useLocalStorage – like useState but persisted in localStorage.
 * All keys are namespaced with "mdc:" so they never clash with other apps.
 */
export function useLocalStorage(key, initial) {
  const k = 'mdc:' + key
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(k)
      return raw === null ? initial : JSON.parse(raw)
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(k, JSON.stringify(value))
    } catch {
      /* storage full or blocked – ignore */
    }
  }, [k, value])

  return [value, setValue]
}

/** Read a stored value once (non-reactive). */
export function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem('mdc:' + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

/** Today's date as YYYY-MM-DD in the device's local time. */
export function todayKey() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
