import { useState } from 'react'
import { useLocalStorage, todayKey } from '../lib/storage'

/** Personal promo reminders: add, edit, delete. Optional "valid until" date marks expired promos. */
export default function PromoReminders() {
  const [promos, setPromos] = useLocalStorage('promos', [])
  const blank = { title: '', details: '', until: '' }
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState(null)
  const today = todayKey()

  const save = () => {
    if (!form.title.trim()) return
    const clean = { ...form, title: form.title.trim(), details: form.details.trim() }
    if (editing) setPromos(promos.map((p) => (p.id === editing ? { ...p, ...clean } : p)))
    else setPromos([{ id: Date.now(), ...clean }, ...promos])
    setForm(blank)
    setEditing(null)
  }

  const edit = (p) => {
    setForm({ title: p.title, details: p.details, until: p.until })
    setEditing(p.id)
  }

  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body p-4 gap-3">
        <h2 className="card-title text-base">Promo reminders</h2>
        <input
          className="input input-bordered"
          placeholder="Promo / reminder title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          className="textarea textarea-bordered h-20"
          placeholder="Details (discount, items covered, requirements…)"
          value={form.details}
          onChange={(e) => setForm({ ...form, details: e.target.value })}
        />
        <label className="form-control">
          <span className="label-text mb-1">Valid until (optional)</span>
          <input
            type="date"
            className="input input-bordered"
            value={form.until}
            onChange={(e) => setForm({ ...form, until: e.target.value })}
          />
        </label>
        <div className="flex gap-2">
          {/* ADDED type="button" */}
          <button type="button" className="btn btn-primary flex-1" onClick={save}>
            {editing ? 'Update promo' : 'Add promo'}
          </button>
          {editing && (
            <button 
              type="button" 
              className="btn btn-ghost" 
              onClick={() => { setForm(blank); setEditing(null) }}
            >
              Cancel
            </button>
          )}
        </div>

        {promos.length === 0 ? (
          <p className="text-sm opacity-60">No promo reminders yet.</p>
        ) : (
          <ul className="space-y-2">
            {promos.map((p) => {
              const expired = p.until && p.until < today
              return (
                <li key={p.id} className={`rounded-xl border border-base-300 p-3 ${expired ? 'opacity-60' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold">{p.title}</div>
                    {p.until && (
                      <span className={`badge badge-sm ${expired ? 'badge-error' : 'badge-success'} badge-outline shrink-0`}>
                        {expired ? 'Expired ' : 'Until '}{p.until}
                      </span>
                    )}
                  </div>
                  {p.details && <p className="text-sm opacity-80 whitespace-pre-wrap mt-1">{p.details}</p>}
                  <div className="flex gap-1 mt-2">
                    {/* ADDED type="button" */}
                    <button type="button" className="btn btn-ghost btn-xs" onClick={() => edit(p)}>Edit</button>
                    <button 
                      type="button" 
                      className="btn btn-ghost btn-xs text-error" 
                      onClick={() => setPromos(promos.filter((x) => x.id !== p.id))}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}