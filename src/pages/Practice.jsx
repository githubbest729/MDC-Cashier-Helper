import { useEffect, useMemo, useRef, useState } from 'react'
import { MEDICINES } from '../data/medicines'
import { useLocalStorage } from '../lib/storage'
import { breakdown, peso, round2, toNum } from '../lib/money'
import {
  CUSTOMERS_PER_SESSION,
  checkReport,
  makeCustomer,
  rating,
  scoreCustomer,
  summarize,
  targetSeconds,
  totalQty,
  truthFromCustomers,
} from '../lib/practice'

// Helper to allow only numbers and one decimal point
const sanitizeMoney = (val) => {
  return val.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1');
}

/**
 * Practice tab: POS simulator.
 * Session = 3 customers (scan items → take payment → give change) + a short cost report.
 * Score = accuracy + speed. History of sessions is saved in localStorage ("practiceHistory").
 */
export default function Practice() {
  const [history, setHistory] = useLocalStorage('practiceHistory', [])
  const [session, setSession] = useState(null) // null = menu
  const [summary, setSummary] = useState(null)
  const [confirmDialog, setConfirmDialog] = useState(null) // 👈 Added for custom confirms

  const start = () => {
    setSummary(null)
    setSession({
      customers: Array.from({ length: CUSTOMERS_PER_SESSION }, makeCustomer),
      idx: 0,
      results: [],
      phase: 'customer', // customer | report
    })
  }

  const finish = (results, customers, entered) => {
    const check = checkReport(entered, truthFromCustomers(customers))
    const sum = summarize(results, check)
    const entry = { id: Date.now(), date: new Date().toISOString(), ...sum }
    setHistory([entry, ...history].slice(0, 50))
    setSummary({ ...sum, check, truth: truthFromCustomers(customers), results })
    setSession(null)
  }

  if (session) {
    if (session.phase === 'report')
      return (
        <ReportStep
          customers={session.customers}
          onSubmit={(entered) => finish(session.results, session.customers, entered)}
        />
      )
    return (
      <CustomerStep
        key={session.idx}
        n={session.idx + 1}
        customer={session.customers[session.idx]}
        onDone={(res) => {
          const results = [...session.results, res]
          const last = session.idx + 1 >= session.customers.length
          setSession({ ...session, results, idx: last ? session.idx : session.idx + 1, phase: last ? 'report' : 'customer' })
        }}
        onQuit={() => setConfirmDialog('quit')} // 👈 Trigger custom dialog
      />
    )
  }

  const best = history.reduce((m, h) => Math.max(m, h.score), 0)
  const avg = history.length ? Math.round(history.reduce((s, h) => s + h.score, 0) / history.length) : 0

  return (
    <div className="space-y-3">
      {summary && <SummaryCard s={summary} />}

      {/* Custom Confirm Dialog */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-base-100 p-4 rounded-xl shadow-xl max-w-sm w-full">
            <h3 className="font-bold text-lg mb-2">Are you sure?</h3>
            <p className="text-sm opacity-70 mb-4">
              {confirmDialog === 'quit' ? 'Quitting will end this session and you will lose your progress.' : 'This will delete all your practice history.'}
            </p>
            <div className="flex gap-2 justify-end">
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmDialog(null)}>Cancel</button>
              <button 
                type="button" 
                className="btn btn-error" 
                onClick={() => {
                  if (confirmDialog === 'quit') setSession(null)
                  else setHistory([])
                  setConfirmDialog(null)
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-3">
          <h2 className="card-title text-base">POS Simulator</h2>
          <p className="text-sm opacity-70">
            Serve {CUSTOMERS_PER_SESSION} customers: scan each item, take the payment, give the right change.
            Then prepare a short cost report. You are scored on accuracy and speed.
          </p>
          <button type="button" className="btn btn-primary h-14 text-lg" onClick={start}>Start practice</button>
          {history.length > 0 && (
            <div className="grid grid-cols-3 gap-2 text-center">
              <Stat label="Sessions" value={history.length} />
              <Stat label="Average" value={avg} />
              <Stat label="Best" value={best} />
            </div>
          )}
        </div>
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-2">
          <div className="flex items-center justify-between">
            <h2 className="card-title text-base">History</h2>
            {history.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-xs text-error"
                onClick={() => setConfirmDialog('clear')} // 👈 Trigger custom dialog
              >
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-sm opacity-60">No sessions yet.</p>
          ) : (
            <ul className="divide-y divide-base-300">
              {history.slice(0, 15).map((h) => (
                <li key={h.id} className="py-2 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">
                      {new Date(h.date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}{' '}
                      {new Date(h.date).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="text-xs opacity-60">{h.accuracy}% accuracy · {h.avgSeconds}s per customer</div>
                  </div>
                  <span className={`badge badge-lg ${h.score >= 75 ? 'badge-success' : h.score >= 60 ? 'badge-warning' : 'badge-error'}`}>
                    {h.score}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-base-200 py-2">
      <div className="text-2xl font-extrabold text-primary">{value}</div>
      <div className="text-xs opacity-60">{label}</div>
    </div>
  )
}

function SummaryCard({ s }) {
  const r = rating(s.score)
  return (
    <div className="card bg-base-100 shadow-md border-2 border-primary">
      <div className="card-body p-4 gap-2 items-center text-center">
        <div className="text-4xl">{r.emoji}</div>
        <div className="text-5xl font-extrabold text-primary">{s.score}</div>
        <div className="font-semibold">{r.label}</div>
        <div className="text-sm opacity-70">{s.accuracy}% accuracy · {s.avgSeconds}s average per customer</div>
        <div className="text-xs opacity-70 w-full text-left space-y-0.5 mt-1">
          {s.results.map((x, i) => (
            <div key={i} className="flex justify-between">
              <span>Customer {i + 1}</span>
              <span>{x.score} pts · {x.seconds}s · change {x.changeOk ? '✅' : '❌'}</span>
            </div>
          ))}
          <div className="flex justify-between"><span>Cost report</span><span>{s.reportScore} pts</span></div>
        </div>
        {s.reportScore < 100 && (
          <div className="text-xs w-full text-left bg-base-200 rounded-lg p-2">
            Correct report: sales {peso(s.truth.sales)}, cash received {peso(s.truth.cash)}, change given {peso(s.truth.change)}
          </div>
        )}
      </div>
    </div>
  )
}

/** One customer: scan → payment → feedback. Calls onDone with the result. */
function CustomerStep({ n, customer, onDone, onQuit }) {
  const [step, setStep] = useState('scan') // scan | pay | review
  const [scanned, setScanned] = useState({}) // medId → qty scanned
  const [wrong, setWrong] = useState(0)
  const [flash, setFlash] = useState(null)
  const [q, setQ] = useState('')
  const [changeText, setChangeText] = useState('')
  const [result, setResult] = useState(null)
  const startRef = useRef(Date.now())
  const [elapsed, setElapsed] = useState(0)

  // Visible stopwatch while the customer is being served
  useEffect(() => {
    if (step === 'review') return
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 500)
    return () => clearInterval(t)
  }, [step])

  const need = Object.fromEntries(customer.items.map((it) => [it.med.id, it.qty]))
  const correctScans = Object.values(scanned).reduce((a, b) => a + b, 0)
  const allScanned = correctScans === totalQty(customer)
  const scannedLines = customer.items.filter((it) => scanned[it.med.id])
  const runningTotal = round2(scannedLines.reduce((s, it) => s + it.med.price * scanned[it.med.id], 0))

  const scan = (m) => {
    if (step !== 'scan' || allScanned) return
    if ((scanned[m.id] || 0) < (need[m.id] || 0)) {
      setScanned({ ...scanned, [m.id]: (scanned[m.id] || 0) + 1 })
      setFlash({ ok: true, text: `Scanned ${m.brand}` })
    } else {
      setWrong((w) => w + 1)
      setFlash({ ok: false, text: `${m.brand} is not in this basket` })
    }
  }

  // Search across all sample medicines; default view = the shelf for this customer
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return customer.shelf
    return MEDICINES.filter((m) => m.brand.toLowerCase().includes(s) || m.generic.toLowerCase().includes(s)).slice(0, 12)
  }, [q, customer])

  const submitChange = () => {
    const seconds = Math.max(1, Math.round((Date.now() - startRef.current) / 1000))
    const changeOk = Math.abs(toNum(changeText) - customer.change) < 0.005
    const { score, scanAccuracy } = scoreCustomer({
      correctScans,
      wrongScans: wrong,
      changeOk,
      seconds,
      target: targetSeconds(customer),
    })
    setResult({ score, scanAccuracy, changeOk, seconds })
    setStep('review')
  }

  const { rows, centavos } = breakdown(customer.change)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <button type="button" className="btn btn-ghost btn-xs" onClick={onQuit}>← Quit</button>
        <div className="text-sm font-semibold">Customer {n} / {CUSTOMERS_PER_SESSION}</div>
        <div className="badge badge-lg badge-outline font-mono">⏱ {step === 'review' ? result.seconds : elapsed}s</div>
      </div>

      {/* The customer's basket */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-2">
          <h3 className="font-semibold text-sm">Customer's basket</h3>
          <ul className="text-sm space-y-1">
            {customer.items.map((it) => (
              <li key={it.med.id} className="flex justify-between">
                <span>{it.qty} × {it.med.brand}</span>
                <span className={(scanned[it.med.id] || 0) >= it.qty ? 'text-success font-semibold' : 'opacity-50'}>
                  {(scanned[it.med.id] || 0)}/{it.qty} scanned
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {step === 'scan' && (
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body p-4 gap-3">
            <h3 className="font-semibold text-sm">Scan items (tap the medicine)</h3>
            <input
              className="input input-bordered"
              type="search"
              placeholder="Search other medicines…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              {list.map((m) => (
                <button type="button" key={m.id} onClick={() => scan(m)} className="btn btn-outline h-auto min-h-14 py-2 flex-col gap-0 normal-case">
                  <span className="font-semibold text-sm leading-tight">{m.brand}</span>
                  <span className="text-[11px] opacity-60 leading-tight">{m.generic}</span>
                </button>
              ))}
            </div>
            {flash && (
              <div className={`alert py-2 text-sm ${flash.ok ? 'alert-success' : 'alert-error'}`} aria-live="polite">{flash.text}</div>
            )}
            <div className="flex items-center justify-between rounded-xl bg-base-200 px-3 py-2">
              <span className="text-sm">Total so far</span>
              <span className="text-xl font-extrabold">{peso(runningTotal)}</span>
            </div>
            <button type="button" className="btn btn-primary h-12" disabled={!allScanned} onClick={() => setStep('pay')}>
              {allScanned ? 'Take payment' : 'Scan all items first'}
            </button>
          </div>
        </div>
      )}

      {step === 'pay' && (
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body p-4 gap-3">
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-base-200 p-3">
                <div className="text-xs opacity-60">Total</div>
                <div className="text-2xl font-extrabold">{peso(customer.total)}</div>
              </div>
              <div className="rounded-xl bg-primary/10 p-3">
                <div className="text-xs opacity-60">Customer pays</div>
                <div className="text-2xl font-extrabold text-primary">{peso(customer.tender)}</div>
              </div>
            </div>
            <label className="form-control">
              <span className="label-text mb-1">How much change do you give?</span>
              <input
                className="input input-bordered input-xl"
                inputMode="decimal"
                placeholder="0.00"
                autoFocus
                value={changeText}
                onChange={(e) => setChangeText(sanitizeMoney(e.target.value))} // 👈 Sanitized input
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && changeText !== '') {
                    e.preventDefault(); // 👈 Prevent default
                    submitChange();
                  }
                }}
              />
            </label>
            <button type="button" className="btn btn-primary h-12" disabled={changeText === ''} onClick={submitChange}>Give change</button>
          </div>
        </div>
      )}

      {step === 'review' && result && (
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body p-4 gap-2">
            <div className={`alert ${result.changeOk ? 'alert-success' : 'alert-error'}`}>
              <span>
                {result.changeOk ? 'Correct change!' : `Wrong change. You entered ${peso(toNum(changeText))}.`} Correct: <b>{peso(customer.change)}</b>
              </span>
            </div>
            {rows.length > 0 && (
              <div className="text-sm">
                Give back: {rows.map((r) => `${r.count} × ₱${r.denom}`).join(', ')}
                {centavos > 0 ? ` + ${centavos} centavos` : ''}
              </div>
            )}
            <div className="text-sm opacity-70">
              Scan accuracy {Math.round(result.scanAccuracy * 100)}% · Time {result.seconds}s (target {targetSeconds(customer)}s)
            </div>
            <div className="text-3xl font-extrabold text-primary text-center">{result.score} pts</div>
            <button
              type="button"
              className="btn btn-primary h-12"
              onClick={() => onDone({ ...result, tender: customer.tender })}
            >
              {n < CUSTOMERS_PER_SESSION ? 'Next customer' : 'Prepare cost report'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Final step: prepare a basic cost report from the 3 transactions just served. */
function ReportStep({ customers, onSubmit }) {
  const [f, setF] = useState({ sales: '', cash: '', change: '' })
  const ready = f.sales !== '' && f.cash !== '' && f.change !== ''
  
  const field = (key, label) => (
    <label className="form-control">
      <span className="label-text mb-1">{label}</span>
      <input
        className="input input-bordered input-xl"
        inputMode="decimal"
        placeholder="0.00"
        value={f[key]}
        onChange={(e) => setF({ ...f, [key]: sanitizeMoney(e.target.value) })} // 👈 Sanitized input
      />
    </label>
  )
  
  return (
    <div className="space-y-3">
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-2">
          <h2 className="card-title text-base">Cost report</h2>
          <p className="text-sm opacity-70">Add up the {customers.length} transactions you just served.</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase opacity-60">
                <th>#</th><th className="text-right">Total</th><th className="text-right">Paid</th><th className="text-right">Change</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c, i) => (
                <tr key={i} className="border-t border-base-300">
                  <td className="py-1">{i + 1}</td>
                  <td className="text-right">{peso(c.total)}</td>
                  <td className="text-right">{peso(c.tender)}</td>
                  <td className="text-right">{peso(c.change)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {field('sales', 'Total sales (₱)')}
          {field('cash', 'Total cash received (₱)')}
          {field('change', 'Total change given (₱)')}
          <button
            type="button"
            className="btn btn-primary h-12 mt-1"
            disabled={!ready}
            onClick={() => onSubmit({ sales: toNum(f.sales), cash: toNum(f.cash), change: toNum(f.change) })}
          >
            Submit report & see score
          </button>
        </div>
      </div>
    </div>
  )
}