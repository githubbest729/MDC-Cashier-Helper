import { useMemo, useState } from 'react'
import { CATEGORIES, MEDICINES } from '../data/medicines'
import { useLocalStorage } from '../lib/storage'
import { dueCount, review } from '../lib/srs'
import Flashcards from './trainer/Flashcards'
import Quiz from './trainer/Quiz'
import TrainerProgress from './trainer/TrainerProgress'

/**
 * Medicine Familiarization Trainer.
 * Holds filters + saved progress; launches Flashcards, Quiz (MC / typed) or Progress view.
 * Saved in localStorage: "srs" (per-medicine box/due) and "trainerStats" (per-category answers).
 */
export default function Trainer() {
  const [progress, setProgress] = useLocalStorage('srs', {})
  const [stats, setStats] = useLocalStorage('trainerStats', {})
  const [prefs, setPrefs] = useLocalStorage('trainerPrefs', { category: 'All', mercuryOnly: false, direction: 'b2g' })
  const [view, setView] = useState('menu') // menu | flash | quizmc | quiztype | progress
  const [confirmReset, setConfirmReset] = useState(false) // 👈 New state for reset

  const pool = useMemo(
    () =>
      MEDICINES.filter(
        (m) => (prefs.category === 'All' || m.category === prefs.category) && (!prefs.mercuryOnly || m.mercury),
      ),
    [prefs],
  )

  const onAnswer = (med, correct) => {
    setProgress((p) => review(p, med.id, correct))
    setStats((s) => {
      const cur = s[med.category] || { attempts: 0, correct: 0 }
      return { ...s, [med.category]: { attempts: cur.attempts + 1, correct: cur.correct + (correct ? 1 : 0) } }
    })
  }
  const exit = () => setView('menu')
  const setPref = (patch) => setPrefs({ ...prefs, ...patch })

  if (view === 'flash') 
    return <Flashcards pool={pool} progress={progress} direction={prefs.direction || 'b2g'} onAnswer={onAnswer} onExit={exit} />
  
  if (view === 'quizmc' || view === 'quiztype')
    return <Quiz pool={pool} progress={progress} direction={prefs.direction || 'b2g'} mode={view === 'quizmc' ? 'mc' : 'type'} onAnswer={onAnswer} onExit={exit} />
  
  if (view === 'progress') {
    return (
      <div className="space-y-3">
        <button type="button" className="btn btn-ghost btn-xs" onClick={exit}>← Back</button>
        
        {/* Custom Reset Confirmation instead of window.confirm */}
        {confirmReset ? (
          <div className="alert alert-error shadow-sm">
            <div>
              <h3 className="font-bold">Are you sure?</h3>
              <div className="text-xs">This will erase all your flashcard and quiz progress.</div>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(false)}>Cancel</button>
              <button 
                type="button" 
                className="btn btn-sm btn-error" 
                onClick={() => {
                  setProgress({})
                  setStats({})
                  setConfirmReset(false)
                }}
              >
                Yes, Reset
              </button>
            </div>
          </div>
        ) : (
          <TrainerProgress
            progress={progress}
            stats={stats}
            onReset={() => setConfirmReset(true)}
          />
        )}
      </div>
    )
  }

  const due = dueCount(pool, progress)
  const empty = pool.length === 0

  return (
    <div className="space-y-3">
      {/* Filters */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-3">
          <h2 className="card-title text-base">Study settings</h2>
          <div className="flex flex-wrap gap-2">
            {['All', ...CATEGORIES].map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setPref({ category: c })}
                className={`btn btn-xs ${prefs.category === c ? 'btn-primary' : 'btn-outline'}`}
              >
                {c}
              </button>
            ))}
          </div>
          <label className="label cursor-pointer justify-between p-0">
            <span className="label-text">Commonly sold at Mercury only</span>
            <input
              type="checkbox"
              className="toggle toggle-primary"
              checked={prefs.mercuryOnly}
              onChange={(e) => setPref({ mercuryOnly: e.target.checked })}
            />
          </label>
          <div>
            <div className="label-text mb-1">Direction</div>
            <div className="join w-full">
              {[
                ['b2g', 'Brand → Generic'],
                ['g2b', 'Generic → Brand'],
                ['mixed', 'Mixed'],
              ].map(([id, label]) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => setPref({ direction: id })}
                  className={`btn btn-sm join-item flex-1 ${prefs.direction === id ? 'btn-primary' : 'btn-outline'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs opacity-60">
            {pool.length} medicines selected · {due} due for review
          </p>
        </div>
      </div>

      {/* Modes */}
      <div className="grid grid-cols-1 gap-2">
        <ModeButton icon="🃏" title="Flashcards" sub="Flip cards, rate yourself" disabled={empty} onClick={() => setView('flash')} />
        <ModeButton icon="🔘" title="Quiz: Multiple choice" sub="10 questions, pick the answer" disabled={empty} onClick={() => setView('quizmc')} />
        <ModeButton icon="⌨️" title="Quiz: Type the answer" sub="10 questions, small typos allowed" disabled={empty} onClick={() => setView('quiztype')} />
        <ModeButton icon="📈" title="Progress tracker" sub="Mastery and score per category" onClick={() => setView('progress')} />
      </div>
    </div>
  )
}

function ModeButton({ icon, title, sub, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="card bg-base-100 shadow-sm text-left active:scale-[0.99] transition disabled:opacity-50"
    >
      <div className="card-body p-4 flex-row items-center gap-3">
        <span className="text-3xl">{icon}</span>
        <div>
          <div className="font-semibold">{title}</div>
          <div className="text-xs opacity-60">{sub}</div>
        </div>
      </div>
    </button>
  )
}