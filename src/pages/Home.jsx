import { useState } from 'react'
import { APP_VERSION } from '../App'
import { MEDICINES } from '../data/medicines'
import { useLocalStorage, readStored, todayKey } from '../lib/storage'
import { peso, round2 } from '../lib/money'
import { dueCount, masteryPercent } from '../lib/srs'
import Logo from '../components/Logo'

/** Home / Dashboard: quick links, today's summary, notes, recent searches, install prompt. */
export default function Home({ go, online, installer }) {
  const [notes, setNotes] = useLocalStorage('notes', [])
  const [recent] = useLocalStorage('recentMeds', [])
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(null)

  // Today's shift summary (read from the Shift module's storage)
  const shift = readStored('shift:' + todayKey(), null)
  const salesTotal = shift ? round2(shift.sales.reduce((s, x) => s + x.amount, 0)) : 0

  const save = () => {
    const t = text.trim()
    if (!t) return
    if (editing) setNotes(notes.map((n) => (n.id === editing ? { ...n, text: t } : n)))
    else setNotes([{ id: Date.now(), text: t }, ...notes])
    setText('')
    setEditing(null)
  }

  // Trainer + practice stats for the dashboard
  const [srs] = useLocalStorage('srs', {})
  const [practice] = useLocalStorage('practiceHistory', [])
  const mastery = masteryPercent(MEDICINES, srs)
  const due = dueCount(MEDICINES, srs)
  const bestPractice = practice.reduce((m, h) => Math.max(m, h.score), 0)

  // Quick access: [label, icon, tab, sub-section]
  const quick = [
    { label: 'Change Calc', icon: '🧮', tab: 'tools', sub: 'calc' },
    { label: 'Med Search', icon: '🔎', tab: 'medicine', sub: 'search' },
    { label: 'Trainer', icon: '🎓', tab: 'medicine', sub: 'trainer' },
    { label: 'Validator', icon: '✅', tab: 'tools', sub: 'validator' },
    { label: 'Cash Slip', icon: '🧾', tab: 'tools', sub: 'slip' },
    { label: 'Cost Report', icon: '📊', tab: 'shift' },
    { label: 'Return / Exch.', icon: '🔁', tab: 'shift' },
    { label: 'Practice', icon: '🎯', tab: 'practice' },
  ]

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {quick.map((q) => (
          <button 
            type="button" 
            key={q.label} 
            onClick={() => go(q.tab, q.sub)} 
            className="btn btn-outline h-20 flex-col gap-1 px-1 normal-case"
          >
            <span className="text-2xl">{q.icon}</span>
            <span className="text-[11px] leading-tight">{q.label}</span>
          </button>
        ))}
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <h2 className="card-title text-base">Today's shift</h2>
          {shift && shift.sales.length > 0 ? (
            <div className="flex justify-between items-end">
              <div>
                <div className="text-3xl font-extrabold text-primary">{peso(salesTotal)}</div>
                <div className="text-xs opacity-60">{shift.sales.length} transactions logged</div>
              </div>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => go('shift')}>Open</button>
            </div>
          ) : (
            <p className="text-sm opacity-60">No sales logged yet. Start in the Shift tab.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => go('medicine', 'trainer')} className="card bg-base-100 shadow-sm text-left">
          <div className="card-body p-4 gap-1">
            <div className="text-xs opacity-60">Medicine mastery</div>
            <div className="text-3xl font-extrabold text-primary">{mastery}%</div>
            <div className="text-xs opacity-60">{due} cards due</div>
          </div>
        </button>
        <button type="button" onClick={() => go('practice')} className="card bg-base-100 shadow-sm text-left">
          <div className="card-body p-4 gap-1">
            <div className="text-xs opacity-60">Practice best score</div>
            <div className="text-3xl font-extrabold text-accent">{practice.length ? bestPractice : '—'}</div>
            <div className="text-xs opacity-60">{practice.length} sessions</div>
          </div>
        </button>
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-2">
          <h2 className="card-title text-base">Quick notes</h2>
          <div className="join w-full">
            <input
              className="input input-bordered join-item flex-1 min-w-0"
              placeholder="Add a note…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault(); // 👈 Prevents accidental form submission
                  save();
                }
              }}
            />
            <button type="button" className="btn btn-primary join-item" onClick={save}>
              {editing ? 'Update' : 'Add'}
            </button>
          </div>
          <ul className="space-y-1">
            {notes.map((n) => (
              <li key={n.id} className="flex items-start gap-2 bg-base-200 rounded-lg px-3 py-2">
                <span className="flex-1 text-sm break-words">{n.text}</span>
                <button type="button" className="btn btn-ghost btn-xs" onClick={() => { setText(n.text); setEditing(n.id) }}>Edit</button>
                <button type="button" className="btn btn-ghost btn-xs text-error" onClick={() => setNotes(notes.filter((x) => x.id !== n.id))}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <h2 className="card-title text-base">Recent medicines</h2>
          {recent.length === 0 ? (
            <p className="text-sm opacity-60">Medicines you look up will appear here.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {recent.map((id) => {
                const m = MEDICINES.find((x) => x.id === id)
                return m ? <span key={id} className="badge badge-lg badge-outline">{m.brand}</span> : null
              })}
            </div>
          )}
        </div>
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={44} />
            <div>
              <div className="font-semibold">About MDC Cashier Helper</div>
              <div className="text-xs opacity-60">
                v{APP_VERSION} · {online ? 'Online' : 'Offline – everything still works'}
              </div>
              <div className="text-[11px] opacity-50">Independent training aid. Not an official Mercury Drug app.</div>
            </div>
          </div>
          {installer.installed ? (
            <span className="badge badge-success">Installed</span>
          ) : installer.canInstall ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={installer.install}>Install App</button>
          ) : (
            <span className="text-xs opacity-60 text-right max-w-[9rem]">Use your browser menu → “Add to Home Screen”</span>
          )}
        </div>
      </div>
    </div>
  )
}