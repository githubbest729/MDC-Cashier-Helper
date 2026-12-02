import { useMemo, useState } from 'react'
import { buildQueue, shuffle } from '../../lib/srs'

/**
 * Flashcards: tap to flip, then rate "Again" / "Got it".
 * Ratings feed the spaced-repetition system via onAnswer(medicine, correct).
 */
export default function Flashcards({ pool, progress, direction, onAnswer, onExit }) {
  // Queue is built once when the session starts
  const [cram, setCram] = useState(false)
  const queue = useMemo(() => buildQueue(pool, progress, 20, cram), [cram]) // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [stats, setStats] = useState({ right: 0, again: 0 })

  if (queue.length === 0) {
    return (
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body items-center text-center gap-3">
          <div className="text-4xl">🎉</div>
          <h3 className="font-bold">All caught up!</h3>
          <p className="text-sm opacity-70">No cards are due for review right now.</p>
          <button type="button" className="btn btn-primary" onClick={() => setCram(true)}>Practice anyway</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>Back</button>
        </div>
      </div>
    )
  }

  if (i >= queue.length) {
    return (
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body items-center text-center gap-2">
          <div className="text-4xl">✅</div>
          <h3 className="font-bold text-lg">Session complete</h3>
          <p>Got it: <b className="text-success">{stats.right}</b> · Again: <b className="text-error">{stats.again}</b></p>
          <button type="button" className="btn btn-primary mt-2" onClick={onExit}>Done</button>
        </div>
      </div>
    )
  }

  const m = queue[i]
  // Direction per card; "mixed" picks randomly but stays stable for this card
  const b2g = direction === 'b2g' ? true : direction === 'g2b' ? false : i % 2 === 0
  const front = b2g ? m.brand : m.generic
  const back = b2g ? m.generic : m.brand
  const frontLabel = b2g ? 'Brand name' : 'Generic name'
  const backLabel = b2g ? 'Generic name' : 'Brand name'

  const rate = (correct) => {
    onAnswer(m, correct)
    setStats((s) => (correct ? { ...s, right: s.right + 1 } : { ...s, again: s.again + 1 }))
    setFlipped(false)
    setI((prev) => prev + 1) // 👈 Changed to functional update
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <button type="button" className="btn btn-ghost btn-xs" onClick={onExit}>← Exit</button>
        <span className="opacity-70">Card {i + 1} / {queue.length}</span>
      </div>
      <progress className="progress progress-primary w-full" value={i} max={queue.length} />

      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        className="w-full card bg-base-100 shadow-md min-h-64 active:scale-[0.99] transition"
        aria-label="Flip card"
      >
        <div className="card-body items-center justify-center text-center gap-2">
          <span className="badge badge-ghost">{flipped ? backLabel : frontLabel}</span>
          <div className={`text-3xl font-extrabold break-words ${flipped ? 'text-primary' : ''}`}>
            {flipped ? back : front}
          </div>
          {flipped ? (
            <div className="text-sm opacity-70 space-y-0.5">
              <div>{m.ingredient}</div>
              <div>{m.uses}</div>
              <div>{m.rx ? 'Prescription required' : 'No prescription needed'}</div>
            </div>
          ) : (
            <div className="text-xs opacity-50 mt-3">Tap to reveal the answer</div>
          )}
        </div>
      </button>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="btn btn-error btn-outline h-14" disabled={!flipped} onClick={() => rate(false)}>
          Again
        </button>
        <button type="button" className="btn btn-primary h-14" disabled={!flipped} onClick={() => rate(true)}>
          Got it
        </button>
      </div>
    </div>
  )
}

// exported for tests/reuse
export { shuffle }