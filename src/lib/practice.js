// Pure logic for the POS practice simulator (kept separate from the UI so it is easy to test).
import { MEDICINES } from '../data/medicines'
import { round2 } from './money'
import { shuffle } from './srs'

export const CUSTOMERS_PER_SESSION = 3

/** Random basket of 2–4 different medicines, qty 1–2 each, plus a tender amount ≥ total. */
export function makeCustomer() {
  const n = 2 + Math.floor(Math.random() * 3)
  const meds = shuffle(MEDICINES).slice(0, n)
  const items = meds.map((med) => ({ med, qty: 1 + Math.floor(Math.random() * 2) }))
  const total = round2(items.reduce((s, it) => s + it.med.price * it.qty, 0))

  // Customer pays with a rounded-up amount (nearest 50 / 100 / 500), always ≥ total
  const options = [...new Set([Math.ceil(total / 50) * 50, Math.ceil(total / 100) * 100, Math.ceil(total / 500) * 500])]
  const tender = options[Math.floor(Math.random() * options.length)]

  // Items on the "shelf" the cashier can scan: the basket plus decoys, shuffled
  const decoys = shuffle(MEDICINES.filter((m) => !meds.includes(m))).slice(0, 8 - n)
  const shelf = shuffle([...meds, ...decoys])
  return { items, total, tender, change: round2(tender - total), shelf }
}

export const totalQty = (c) => c.items.reduce((s, it) => s + it.qty, 0)

/** Seconds allowed for a "full speed" customer: grows with the number of items. */
export const targetSeconds = (c) => 12 + 8 * totalQty(c)

/** 20 points for finishing within target, falling linearly to 0 at 3× the target. */
export function speedPoints(seconds, target) {
  if (seconds <= target) return 20
  if (seconds >= target * 3) return 0
  return Math.round(20 * (1 - (seconds - target) / (target * 2)))
}

/**
 * Score one customer (max 100): scanning accuracy 40 + correct change 40 + speed 20.
 * scanAccuracy = correct scans / (correct scans + wrong scans), between 0 and 1.
 */
export function scoreCustomer({ correctScans, wrongScans, changeOk, seconds, target }) {
  const scanAccuracy = correctScans + wrongScans === 0 ? 0 : correctScans / (correctScans + wrongScans)
  const score = Math.round(40 * scanAccuracy + (changeOk ? 40 : 0) + speedPoints(seconds, target))
  return { score, scanAccuracy }
}

/** Compare typed cost-report numbers with the truth (within 1 centavo). */
export function checkReport(entered, truth) {
  const ok = (a, b) => Math.abs(a - b) < 0.005
  return {
    sales: ok(entered.sales, truth.sales),
    cash: ok(entered.cash, truth.cash),
    change: ok(entered.change, truth.change),
  }
}

export function truthFromCustomers(customers) {
  return {
    sales: round2(customers.reduce((s, c) => s + c.total, 0)),
    cash: round2(customers.reduce((s, c) => s + c.tender, 0)),
    change: round2(customers.reduce((s, c) => s + c.change, 0)),
  }
}

/** Final session summary from per-customer results and the report check. */
export function summarize(results, reportCheck) {
  const reportHits = Object.values(reportCheck).filter(Boolean).length
  const reportScore = Math.round((reportHits / 3) * 100)
  const score = Math.round((results.reduce((s, r) => s + r.score, 0) + reportScore) / (results.length + 1))

  // Accuracy = average of every accuracy check (scan accuracy, change, report fields)
  const checks = [
    ...results.map((r) => r.scanAccuracy),
    ...results.map((r) => (r.changeOk ? 1 : 0)),
    ...Object.values(reportCheck).map((v) => (v ? 1 : 0)),
  ]
  const accuracy = Math.round((checks.reduce((a, b) => a + b, 0) / checks.length) * 100)
  
  // 👇 Added a safety check to prevent NaN if the session ends early
  const avgSeconds = results.length > 0 
    ? Math.round(results.reduce((s, r) => s + r.seconds, 0) / results.length) 
    : 0

  return { score, accuracy, avgSeconds, reportScore }
}

export function rating(score) {
  if (score >= 90) return { label: 'Excellent', emoji: '🏆' }
  if (score >= 75) return { label: 'Good job', emoji: '👍' }
  if (score >= 60) return { label: 'Keep practicing', emoji: '💪' }
  return { label: 'Needs more practice', emoji: '📚' }
}