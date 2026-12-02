// Spaced repetition (Leitner boxes) + answer matching helpers for the Medicine Trainer.
//
// Each medicine has a "box" from 1 to 5.
//   Correct answer → moves up one box (reviewed less often)
//   Wrong answer   → back to box 1 (reviewed again right away)
// Progress shape (stored in localStorage "srs"):  { [medicineId]: { box, due, seen, right } }

const DAY = 24 * 60 * 60 * 1000

// Days until next review, indexed by box number (index 0 unused)
export const INTERVAL_DAYS = [0, 0, 1, 3, 7, 14]

// How "mastered" each box counts as (unseen = 0)
const MASTERY = [0, 0.15, 0.4, 0.65, 0.85, 1]

/** Return updated progress after answering one card. Does not mutate the input. */
export function review(progress, id, correct, now = Date.now()) {
  const prev = progress[id] || { box: 1, due: 0, seen: 0, right: 0 }
  const box = correct ? Math.min(5, prev.box + 1) : 1
  return {
    ...progress,
    [id]: {
      box,
      due: now + INTERVAL_DAYS[box] * DAY,
      seen: prev.seen + 1,
      right: prev.right + (correct ? 1 : 0),
    },
  }
}

export function isDue(progress, id, now = Date.now()) {
  const p = progress[id]
  return !p || p.due <= now
}

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Build a study queue: overdue cards first (most overdue first), then new cards.
 * If nothing is due and `cram` is true, returns the whole pool shuffled.
 */
export function buildQueue(pool, progress, limit, cram = false, now = Date.now()) {
  const reviewing = pool
    .filter((m) => progress[m.id] && progress[m.id].due <= now)
    .sort((a, b) => progress[a.id].due - progress[b.id].due)
  const fresh = shuffle(pool.filter((m) => !progress[m.id]))
  const due = [...reviewing, ...fresh]
  if (due.length === 0 && cram) return shuffle(pool).slice(0, limit)
  return due.slice(0, limit)
}

export function dueCount(pool, progress, now = Date.now()) {
  return pool.filter((m) => isDue(progress, m.id, now)).length
}

/** Overall mastery 0–100 for a list of medicines. */
export function masteryPercent(pool, progress) {
  if (pool.length === 0) return 0
  const sum = pool.reduce((s, m) => s + (progress[m.id] ? MASTERY[progress[m.id].box] : 0), 0)
  return Math.round((sum / pool.length) * 100)
}

// ---------- Answer matching ----------

/** lowercase, remove accents/punctuation/extra spaces */
export function norm(s) {
  return String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9+ ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Levenshtein edit distance (small strings only). */
export function lev(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return dp[a.length][b.length]
}

/** "Losartan (Cozaar)" → ["losartan cozaar", "losartan", "cozaar"] */
export function variants(label) {
  const out = new Set([norm(label)])
  const m = label.match(/^(.*?)\((.*?)\)/)
  if (m) {
    out.add(norm(m[1]))
    out.add(norm(m[2]))
  }
  return [...out].filter(Boolean)
}

/** Is typed text acceptable for any of the accepted labels? Allows small typos. */
export function matches(typed, acceptedLabels) {
  const t = norm(typed)
  if (!t) return false
  return acceptedLabels.some((label) =>
    variants(label).some((v) => {
      if (t === v) return true
      const tol = v.length > 8 ? 2 : v.length > 4 ? 1 : 0
      if (lev(t, v) <= tol) return true
      // typed first word of a multi-word name, e.g. "alaxan" for "Alaxan FR"
      const first = v.split(' ')[0]
      return v.includes(' ') && t === first && first.length >= 5
    }),
  )
}
