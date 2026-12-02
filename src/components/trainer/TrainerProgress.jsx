import { CATEGORIES, MEDICINES } from '../../data/medicines'
import { masteryPercent } from '../../lib/srs'

/** Progress tracker: overall mastery + per-category mastery and answer accuracy. */
export default function TrainerProgress({ progress, stats, onReset }) {
  // 👇 Added Math.round() to prevent long decimals breaking the UI
  const overall = Math.round(masteryPercent(MEDICINES, progress))
  const seenTotal = MEDICINES.filter((m) => progress[m.id]).length

  return (
    <div className="space-y-3">
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body items-center text-center gap-2">
          <div 
            className="radial-progress text-primary" 
            style={{ '--value': overall, '--size': '8rem', '--thickness': '0.7rem' }} 
            role="progressbar" 
            aria-valuenow={overall}
            aria-valuemin="0"    // 👈 Added
            aria-valuemax="100"  // 👈 Added
          >
            <span className="text-3xl font-extrabold">{overall}%</span>
          </div>
          <div className="font-semibold">Overall mastery</div>
          <div className="text-xs opacity-60">{seenTotal} of {MEDICINES.length} medicines studied</div>
        </div>
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-3">
          <h3 className="font-semibold">By category</h3>
          {CATEGORIES.map((c) => {
            const list = MEDICINES.filter((m) => m.category === c)
            if (list.length === 0) return null
            
            // 👇 Added Math.round() here too
            const mastery = Math.round(masteryPercent(list, progress))
            const s = stats[c] || { attempts: 0, correct: 0 }
            const acc = s.attempts ? Math.round((s.correct / s.attempts) * 100) : null
            
            return (
              <div key={c}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{c}</span>
                  <span className="opacity-70">
                    {mastery}% mastery{acc !== null ? ` · ${acc}% correct (${s.correct}/${s.attempts})` : ''}
                  </span>
                </div>
                <progress className="progress progress-primary w-full" value={mastery} max="100" />
              </div>
            )
          })}
        </div>
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <h3 className="font-semibold">How spaced repetition works</h3>
          <p className="text-sm opacity-70">
            Cards you get right move up a level and come back later (1, 3, 7 then 14 days). Cards you miss return to level 1
            and show up again right away. Mastery is the average level across all medicines.
          </p>
          {/* 👇 Added type="button" */}
          <button type="button" className="btn btn-ghost btn-sm text-error self-start" onClick={onReset}>
            Reset all trainer progress
          </button>
        </div>
      </div>
    </div>
  )
}