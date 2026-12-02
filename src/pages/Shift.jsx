import { useRef, useState } from 'react'
import { useLocalStorage, todayKey } from '../lib/storage'
import { peso, round2, toNum, DENOMINATIONS } from '../lib/money'
import ReturnExchange from '../components/ReturnExchange'
import PromoReminders from '../components/PromoReminders'

const PAYMENT_TYPES = ['Cash', 'Card', 'Gift Certificate', 'Charge']

// 👈 Added money sanitizer
const sanitizeMoney = (val) => {
  return val.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1');
}

/**
 * Shift tab. Phase 1: Sales Log + Daily Cost Report (PNG/PDF export).
 * All data is saved per-day in localStorage under "shift:<YYYY-MM-DD>".
 */
export default function Shift() {
  const date = todayKey()
  const [shift, setShift] = useLocalStorage('shift:' + date, {
    cashier: '',
    opening: {},
    closing: {},
    sales: [],
  })
  const [type, setType] = useState('Cash')
  const [amount, setAmount] = useState('')
  const [showResetConfirm, setShowResetConfirm] = useState(false) // 👈 Added custom confirm state
  const reportRef = useRef(null)

  const patch = (p) => setShift({ ...shift, ...p })

  // ---- Sales log ----
  const addSale = () => {
    const a = round2(toNum(amount))
    if (a <= 0) return
    patch({ sales: [...shift.sales, { id: Date.now(), type, amount: a, time: new Date().toISOString() }] })
    setAmount('')
  }
  const removeSale = (id) => patch({ sales: shift.sales.filter((s) => s.id !== id) })

  // ---- Totals (auto-calculated) ----
  const totals = Object.fromEntries(PAYMENT_TYPES.map((t) => [t, 0]))
  const counts = Object.fromEntries(PAYMENT_TYPES.map((t) => [t, 0]))
  shift.sales.forEach((s) => {
    totals[s.type] = round2(totals[s.type] + s.amount)
    counts[s.type] += 1
  })
  const grand = round2(Object.values(totals).reduce((a, b) => a + b, 0))
  const countSum = (c) => DENOMINATIONS.reduce((sum, d) => sum + d * (toNum(c[d]) || 0), 0)
  const openingCash = countSum(shift.opening)
  const closingCash = countSum(shift.closing)
  const expectedCash = round2(openingCash + totals.Cash)
  const variance = round2(closingCash - expectedCash)

  // ---- Export ----
  const exportImage = async () => {
    const html2canvas = (await import('html2canvas')).default
    const canvas = await html2canvas(reportRef.current, { scale: 2, backgroundColor: '#ffffff' })
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = `cost-report-${date}.png`
    a.click()
  }
  const exportPdf = async () => {
    const html2canvas = (await import('html2canvas')).default
    const { jsPDF } = await import('jspdf')
    const canvas = await html2canvas(reportRef.current, { scale: 2, backgroundColor: '#ffffff' })
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
    const w = 190
    const h = (canvas.height * w) / canvas.width
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, 10, w, Math.min(h, 277))
    pdf.save(`cost-report-${date}.pdf`)
  }

  const resetDay = () => {
    setShift({ cashier: '', opening: {}, closing: {}, sales: [] })
    setShowResetConfirm(false)
  }

  return (
    <div className="space-y-3">
      {/* Custom Reset Confirmation */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-base-100 p-4 rounded-xl shadow-xl max-w-sm w-full">
            <h3 className="font-bold text-lg mb-2">Clear today's data?</h3>
            <p className="text-sm opacity-70 mb-4">This will permanently delete all sales and cash counts for today.</p>
            <div className="flex gap-2 justify-end">
              <button type="button" className="btn btn-ghost" onClick={() => setShowResetConfirm(false)}>Cancel</button>
              <button type="button" className="btn btn-error" onClick={resetDay}>Clear Data</button>
            </div>
          </div>
        </div>
      )}

      {/* Cashier name */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <label className="form-control">
            <span className="label-text mb-1">Cashier name (shows on report)</span>
            <input
              className="input input-bordered"
              value={shift.cashier}
              onChange={(e) => patch({ cashier: e.target.value })}
              placeholder="e.g. Juan Dela Cruz"
            />
          </label>
        </div>
      </div>

      {/* Cash count checklists */}
      <CashCount title="Opening Cash Count" counts={shift.opening} onChange={(c) => patch({ opening: c })} />
      <CashCount title="Closing Cash Count" counts={shift.closing} onChange={(c) => patch({ closing: c })} />

      {/* Sales log */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-3">
          <h2 className="card-title text-base">Sales Log</h2>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENT_TYPES.map((t) => (
              <button
                type="button"
                key={t}
                className={`btn btn-sm ${type === t ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setType(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="join w-full">
            <input
              className="input input-bordered join-item input-xl flex-1 min-w-0"
              inputMode="decimal"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(sanitizeMoney(e.target.value))} // 👈 Sanitized input
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault(); // 👈 Prevent accidental form submission
                  addSale();
                }
              }}
            />
            <button type="button" className="btn btn-primary join-item h-14" onClick={addSale}>Add</button>
          </div>
          {shift.sales.length > 0 && (
            <ul className="divide-y divide-base-300 max-h-60 overflow-auto rounded-lg border border-base-300">
              {[...shift.sales].reverse().map((s) => (
                <li key={s.id} className="flex items-center justify-between px-3 py-2">
                  <div>
                    <div className="font-medium">{peso(s.amount)}</div>
                    <div className="text-xs opacity-60">
                      {s.type} · {new Date(s.time).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <button type="button" className="btn btn-ghost btn-xs text-error" onClick={() => removeSale(s.id)}>Delete</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Daily Cost Report */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-3">
          <h2 className="card-title text-base">Daily Cost Report</h2>
          {/* This block is what gets exported – always light colors for clean print */}
          <div ref={reportRef} className="bg-white text-gray-900 rounded-lg p-4 border border-gray-200">
            <div className="text-center border-b border-gray-300 pb-2 mb-3">
              <img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" width="40" height="40" className="mx-auto mb-1" />
              <div className="font-extrabold text-lg" style={{ color: '#00843d' }}>END-OF-SHIFT COST REPORT</div>
              <div className="text-xs text-gray-600">
                {new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
              </div>
              <div className="text-sm">Cashier: <strong>{shift.cashier || '—'}</strong></div>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 text-xs uppercase">
                  <th className="py-1">Payment</th>
                  <th className="py-1 text-center">Txns</th>
                  <th className="py-1 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {PAYMENT_TYPES.map((t) => (
                  <tr key={t} className="border-t border-gray-100">
                    <td className="py-1">{t}</td>
                    <td className="py-1 text-center">{counts[t]}</td>
                    <td className="py-1 text-right">{peso(totals[t])}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-gray-400 font-bold">
                  <td className="py-1">TOTAL SALES</td>
                  <td className="py-1 text-center">{shift.sales.length}</td>
                  <td className="py-1 text-right">{peso(grand)}</td>
                </tr>
              </tbody>
            </table>
            <div className="mt-3 pt-2 border-t border-gray-300 text-sm space-y-1">
              <Line label="Opening cash" value={peso(openingCash)} />
              <Line label="+ Cash sales" value={peso(totals.Cash)} />
              <Line label="Expected cash" value={peso(expectedCash)} bold />
              <Line label="Counted closing cash" value={peso(closingCash)} bold />
              <Line
                label="Over / (Short)"
                value={peso(variance)}
                color={variance === 0 ? '#00843d' : '#d71920'}
                bold
              />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-6 text-xs text-gray-600">
              <div className="border-t border-gray-400 pt-1 text-center">Cashier signature</div>
              <div className="border-t border-gray-400 pt-1 text-center">Supervisor signature</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-primary" onClick={exportImage}>Save as Image</button>
            <button type="button" className="btn btn-secondary" onClick={exportPdf}>Save as PDF</button>
          </div>
          <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => setShowResetConfirm(true)}>Reset today's data</button>
        </div>
      </div>

      <ReturnExchange />
      <PromoReminders />
    </div>
  )
}

function Line({ label, value, bold, color }) {
  return (
    <div className="flex justify-between" style={{ fontWeight: bold ? 700 : 400, color }}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

/** Collapsible denomination counter used for opening and closing cash. */
function CashCount({ title, counts, onChange }) {
  const total = DENOMINATIONS.reduce((s, d) => s + d * (toNum(counts[d]) || 0), 0)
  return (
    <div className="collapse collapse-arrow bg-base-100 shadow-sm">
      <input type="checkbox" aria-label={title} />
      <div className="collapse-title font-semibold flex justify-between pr-10">
        <span>{title}</span>
        <span className="text-primary">{peso(total)}</span>
      </div>
      <div className="collapse-content">
        <div className="grid grid-cols-3 gap-2 pt-1">
          {DENOMINATIONS.map((d) => (
            <label key={d} className="form-control">
              <span className="label-text text-xs mb-0.5">₱{d.toLocaleString()}</span>
              <input
                className="input input-bordered input-sm"
                inputMode="numeric"
                placeholder="0"
                value={counts[d] ?? ''}
                // This sanitization is already perfect
                onChange={(e) => onChange({ ...counts, [d]: e.target.value.replace(/\D/g, '') })}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}