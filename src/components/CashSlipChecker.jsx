import { useState } from 'react'
import { peso, round2, toNum } from '../lib/money'

const METHODS = ['Cash', 'Card', 'Gift Certificate', 'Charge']
// Moved outside the component so it's only created once
const EMPTY_STATE = { total: '', items: '', method: '' }

/**
 * Cash Slip Checker: enter what the cash slip says and what the POS / receipt shows,
 * then compare Total Amount, Number of Items and Payment Method.
 */
export default function CashSlipChecker() {
  const [slip, setSlip] = useState(EMPTY_STATE)
  const [pos, setPos] = useState(EMPTY_STATE)

  const filled = (x) => x.total !== '' && x.items !== '' && x.method !== ''
  const ready = filled(slip) && filled(pos)

  const checks = ready
    ? [
        {
          label: 'Total amount',
          ok: round2(toNum(slip.total)) === round2(toNum(pos.total)),
          detail: `Slip ${peso(toNum(slip.total))} vs POS ${peso(toNum(pos.total))}`,
          fix: `Difference of ${peso(Math.abs(round2(toNum(slip.total) - toNum(pos.total))))}`,
        },
        {
          label: 'Number of items',
          ok: parseInt(slip.items, 10) === parseInt(pos.items, 10),
          detail: `Slip ${slip.items} vs POS ${pos.items}`,
          fix: 'Re-count items against the slip',
        },
        {
          label: 'Payment method',
          ok: slip.method === pos.method,
          detail: `Slip ${slip.method} vs POS ${pos.method}`,
          fix: 'Correct the payment method before closing',
        },
      ]
    : []
  const allOk = checks.length > 0 && checks.every((c) => c.ok)

  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body p-4 gap-4">
        <div className="flex items-center justify-between">
          <h2 className="card-title text-base">Cash Slip Checker</h2>
          <button className="btn btn-ghost btn-xs" onClick={() => { setSlip(EMPTY_STATE); setPos(EMPTY_STATE) }}>Clear</button>
        </div>

        <Form title="1. Cash slip" value={slip} onChange={setSlip} />
        <Form title="2. POS / receipt" value={pos} onChange={setPos} />

        {!ready && <p className="text-sm opacity-60 text-center">Fill in both sections to compare.</p>}

        {ready && (
          <div className="space-y-2" aria-live="polite">
            <div className={`rounded-xl p-4 text-center font-bold text-lg ${allOk ? 'bg-success/15 text-success' : 'bg-error/15 text-error'}`}>
              {allOk ? '✅ PASS – everything matches' : '❌ MISMATCH – check before completing'}
            </div>
            <ul className="divide-y divide-base-300 rounded-lg border border-base-300">
              {checks.map((c) => (
                <li key={c.label} className="px-3 py-2 flex items-start gap-2">
                  <span className="text-lg">{c.ok ? '✅' : '❌'}</span>
                  <div className="text-sm">
                    <div className="font-medium">{c.label}</div>
                    <div className="opacity-70">{c.detail}</div>
                    {!c.ok && <div className="text-error">{c.fix}</div>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

function Form({ title, value, onChange }) {
  const set = (patch) => onChange({ ...value, ...patch })
  
  // Helper to allow only numbers and one decimal point
  const sanitizeMoney = (val) => {
    return val.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1');
  }

  return (
    <fieldset className="space-y-2">
      <legend className="font-semibold text-sm mb-1">{title}</legend>
      <div className="grid grid-cols-2 gap-2">
        <input
          className="input input-bordered"
          inputMode="decimal"
          placeholder="Total ₱"
          aria-label={`${title} total amount`}
          value={value.total}
          onChange={(e) => set({ total: sanitizeMoney(e.target.value) })} // 👈 Added sanitization
        />
        <input
          className="input input-bordered"
          inputMode="numeric"
          placeholder="No. of items"
          aria-label={`${title} number of items`}
          value={value.items}
          onChange={(e) => set({ items: e.target.value.replace(/\D/g, '') })}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {METHODS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => set({ method: m })}
            className={`btn btn-sm ${value.method === m ? 'btn-primary' : 'btn-outline'}`}
          >
            {m}
          </button>
        ))}
      </div>
    </fieldset>
  )
}