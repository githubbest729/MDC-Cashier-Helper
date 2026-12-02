// Philippine peso helpers

export const DENOMINATIONS = [1000, 500, 200, 100, 50, 20, 10, 5, 1]

const fmt = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
})

/** Format a number as ₱1,234.50 */
export function peso(n) {
  const v = Number.isFinite(n) ? n : 0
  return fmt.format(v).replace('PHP', '₱').replace(/\s/g, '')
}

/** Parse user input like "1,250.50" into a number (NaN-safe → 0). */
export function toNum(v) {
  const n = parseFloat(String(v).replace(/,/g, ''))
  return Number.isFinite(n) ? n : 0
}

/** Round to centavos to avoid floating point drift (e.g. 0.1 + 0.2). */
export function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

/**
 * Greedy denomination breakdown of the whole-peso part of `amount`.
 * Centavos (if any) are returned separately since coins below ₱1 are not listed.
 * Returns { rows: [{denom, count}], centavos }
 */
export function breakdown(amount) {
  // 👇 Guard clause added
  if (!Number.isFinite(amount) || amount <= 0) {
    return { rows: [], centavos: 0 }
  }

  const cents = Math.round(amount * 100)
  let pesos = Math.floor(cents / 100)
  const centavos = cents % 100
  const rows = []
  
  for (const d of DENOMINATIONS) {
    const count = Math.floor(pesos / d)
    if (count > 0) rows.push({ denom: d, count })
    pesos -= count * d
  }
  
  return { rows, centavos }
}