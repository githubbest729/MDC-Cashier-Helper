import { MEDICINES } from '../data/medicines'
import { norm, shuffle } from './srs'

/**
 * Build one question for medicine m.
 * Several brands can share a generic (e.g. Biogesic / Tempra = Paracetamol), so for
 * "generic → brand" every brand with that generic counts as correct.
 */
export function makeQuestion(m, direction, mode, idx) {
  const b2g = direction === 'b2g' ? true : direction === 'g2b' ? false : idx % 2 === 0
  const prompt = b2g ? m.brand : m.generic
  const answer = b2g ? m.generic : m.brand
  const sameGeneric = MEDICINES.filter((x) => norm(x.generic) === norm(m.generic))
  const accepted = b2g ? [m.generic] : sameGeneric.map((x) => x.brand)

  let options = []
  if (mode === 'mc') {
    const bannedGenerics = new Set([norm(m.generic)])
    // Prefer same-category distractors so the choices look plausible
    const pool = shuffle(MEDICINES.filter((x) => !bannedGenerics.has(norm(x.generic))))
    pool.sort((a, b) => (b.category === m.category) - (a.category === m.category))
    const seen = new Set([norm(answer)])
    for (const x of pool) {
      const label = b2g ? x.generic : x.brand
      if (seen.has(norm(label))) continue
      seen.add(norm(label))
      options.push(label)
      if (options.length === 3) break
    }
    options = shuffle([answer, ...options])
  }
  return { med: m, b2g, prompt, answer, accepted, options, mode }
}
