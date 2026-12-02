import { useMemo, useRef, useState } from 'react'
import { buildQueue, matches, norm, shuffle } from '../../lib/srs'
import { makeQuestion } from '../../lib/quizgen'

const QUIZ_LENGTH = 10

/** Quiz: 10 questions, multiple choice or type-the-answer. Results feed spaced repetition. */
export default function Quiz({ pool, progress, direction, mode, onAnswer, onExit }) {
  const queue = useMemo(() => {
    let q = buildQueue(pool, progress, QUIZ_LENGTH, true)
    // top up with random cards if fewer than 10 are due so a quiz always feels complete
    if (q.length < Math.min(QUIZ_LENGTH, pool.length)) {
      const extra = shuffle(pool.filter((p) => !q.includes(p))).slice(0, QUIZ_LENGTH - q.length)
      q = [...q, ...extra]
    }
    return q
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  
  const questions = useMemo(() => queue.map((m, i) => makeQuestion(m, direction, mode, i)), [queue, direction, mode])

  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null) // chosen / typed answer
  const [typed, setTyped] = useState('')
  const [result, setResult] = useState(null) // true | false for current question
  const [log, setLog] = useState([])
  const inputRef = useRef(null)

  if (questions.length === 0) {
    return (
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body items-center text-center">
          <p>No medicines match this filter.</p>
          <button type="button" className="btn btn-ghost" onClick={onExit}>Back</button>
        </div>
      </div>
    )
  }

  if (i >= questions.length) {
    const right = log.filter((l) => l.ok).length
    const pct = Math.round((right / questions.length) * 100)
    return (
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body gap-3">
          <div className="text-center">
            <div className="text-5xl font-extrabold text-primary">{pct}%</div>
            <div className="opacity-70">{right} of {questions.length} correct</div>
          </div>
          {log.some((l) => !l.ok) && (
            <div>
              <div className="font-semibold text-sm mb-1">Review these:</div>
              <ul className="space-y-1 text-sm">
                {log.filter((l) => !l.ok).map((l, k) => (
                  <li key={k} className="bg-base-200 rounded-lg px-3 py-2">
                    <b>{l.q.prompt}</b> → {l.q.answer}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button type="button" className="btn btn-primary" onClick={onExit}>Done</button>
        </div>
      </div>
    )
  }

  const q = questions[i]
  const answered = result !== null

  const submit = (value) => {
    if (answered) return
    const ok = q.mode === 'mc' ? q.accepted.some((a) => norm(a) === norm(value)) : matches(value, q.accepted)
    setPicked(value)
    setResult(ok)
    setLog((l) => [...l, { q, ok }])
    onAnswer(q.med, ok)
  }

  const next = () => {
    setI((prev) => prev + 1) // 👈 Best practice functional update
    setPicked(null)
    setTyped('')
    setResult(null)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <button type="button" className="btn btn-ghost btn-xs" onClick={onExit}>← Exit</button>
        <span className="opacity-70">Question {i + 1} / {questions.length}</span>
      </div>
      <progress className="progress progress-primary w-full" value={i} max={questions.length} />

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body gap-3">
          <div className="text-xs uppercase opacity-60">
            {q.b2g ? 'What is the generic name of…' : 'Name a brand for the generic…'}
          </div>
          <div className="text-3xl font-extrabold break-words">{q.prompt}</div>

          {q.mode === 'mc' ? (
            <div className="grid gap-2">
              {/* 👇 Added idx for unique key */}
              {q.options.map((o, idx) => {
                const isRight = q.accepted.some((a) => norm(a) === norm(o))
                const isPicked = picked !== null && norm(picked) === norm(o)
                let cls = 'btn-outline'
                if (answered && isRight) cls = 'btn-success'
                else if (answered && isPicked) cls = 'btn-error'
                return (
                  <button
                    key={idx} // 👈 Changed from key={o}
                    type="button" // 👈 Added
                    disabled={answered} // 👈 Simplified disabled logic
                    onClick={() => submit(o)}
                    className={`btn h-auto min-h-14 py-2 normal-case justify-start text-left whitespace-normal ${cls}`}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="space-y-2">
              <input
                ref={inputRef}
                className="input input-bordered input-xl w-full"
                placeholder="Type your answer"
                value={typed}
                disabled={answered}
                autoCapitalize="none"
                autoCorrect="off"
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && typed.trim() && submit(typed)}
              />
              {!answered && (
                <button type="button" className="btn btn-primary w-full" disabled={!typed.trim()} onClick={() => submit(typed)}>
                  Check
                </button>
              )}
            </div>
          )}

          {answered && (
            <div className={`alert ${result ? 'alert-success' : 'alert-error'} text-sm`}>
              <span>
                {result ? 'Correct!' : 'Not quite.'} {q.b2g ? 'Generic' : 'Brand'}: <b>{q.answer}</b>
                {!q.b2g && q.accepted.length > 1 ? ` (also: ${q.accepted.filter((a) => a !== q.answer).join(', ')})` : ''}
              </span>
            </div>
          )}
          {answered && (
            <button type="button" className="btn btn-primary h-12" onClick={next}>
              {i + 1 === questions.length ? 'See results' : 'Next'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}