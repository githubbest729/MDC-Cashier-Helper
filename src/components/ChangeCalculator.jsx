import { useState } from 'react'
import { breakdown, peso, round2, toNum } from '../lib/money'

// Quick-tender buttons so the cashier can tap instead of typing
const QUICK = [20, 50, 100, 200, 500, 1000]

/** Phase 1: Change Calculator with Philippine peso denomination breakdown. */
export default function ChangeCalculator() {
  const [total, setTotal] = useState('')
  const [received, setReceived] = useState('')

  const t = toNum(total)
  const r = toNum(received)
  const change = round2(r - t)
  const ready = total !== '' && received !== ''
  const short = ready && change < 0
  const { rows, centavos } = ready && change > 0 ? breakdown(change) : { rows: [], centavos: 0 }

  const clear = () => {
    setTotal('')
    setReceived('')
  }

  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body p-4 gap-3">
        <div className="flex items-center justify-between">
          <h2 className="card-title text-base">Change Calculator</h2>
          <button className="btn btn-ghost btn-xs" onClick={clear}>Clear</button>
        </div>

        <label className="form-control">
          <span className="label-text mb-1">Total amount</span>
          <input
            className="input input-bordered input-xl"
            inputMode="decimal"
            placeholder="0.00"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
          />
        </label>

        <label className="form-control">
          <span className="label-text mb-1">Amount received</span>
          <input
            className="input input-bordered input-xl"
            inputMode="decimal"
            placeholder="0.00"
            value={received}
            onChange={(e) => setReceived(e.target.value)}
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <button key={q} className="btn btn-sm btn-outline" onClick={() => setReceived(String(q))}>
              ₱{q.toLocaleString()}
            </button>
          ))}
          {/* Changed to .toFixed(2) so it formats nicely like 100.00 instead of 100 */}
          <button className="btn btn-sm btn-outline" onClick={() => t > 0 && setReceived(t.toFixed(2))}>
            Exact
          </button>
        </div>

        {/* Result */}
        <div
          className={`rounded-xl p-4 text-center ${
            !ready ? 'bg-base-200' : short ? 'bg-error/15 text-error' : 'bg-success/15 text-success'
          }`}
          aria-live="polite"
        >
          {/* Changed 'Still short' to 'Short by' to prevent cashier confusion */}
          <div className="text-xs uppercase tracking-wide opacity-70">{short ? 'Short by' : 'Change'}</div>
          <div className="text-4xl font-extrabold">{ready ? peso(Math.abs(change)) : '₱0.00'}</div>
        </div>

        {/* Denomination breakdown */}
        {rows.length > 0 && (
          <div>
            <div className="text-sm font-semibold mb-2">Give back:</div>
            <ul className="divide-y divide-base-300 rounded-lg border border-base-300">
              {rows.map(({ denom, count }) => (
                <li key={denom} className="flex items-center justify-between px-3 py-2">
                  <span className="font-medium">₱{denom.toLocaleString()}</span>
                  <span className="badge badge-lg badge-primary">× {count}</span>
                </li>
              ))}
            </ul>
            {centavos > 0 && (
              <p className="text-xs mt-2 opacity-70">
                Plus {centavos} centavo{centavos > 1 ? 's' : ''} (coins below ₱1).
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}