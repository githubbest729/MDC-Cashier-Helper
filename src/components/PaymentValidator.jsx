import { useLocalStorage, todayKey } from '../lib/storage'
import { useState, useEffect } from 'react'
import CounterfeitTips from './CounterfeitTips'

const CHECKS = [
  { id: 'slip', label: 'Did I check the cash slip?', hint: 'Slip matches the customer and the items handed over.' },
  { id: 'amount', label: 'Is the amount correct?', hint: 'Total on the slip equals the total on the POS screen.' },
  { id: 'signed', label: 'Is the receipt signed (if needed)?', hint: 'Charge, senior/PWD or other transactions that require a signature.' },
  { id: 'method', label: 'Does the payment method match?', hint: 'Cash, card, gift certificate or charge is entered correctly.' },
  { id: 'change', label: 'Did I count the change aloud in front of the customer?', hint: 'Count from the total up to the amount received.' },
  { id: 'receipt', label: 'Did I hand over the official receipt?', hint: 'Give the receipt and the change together.' },
]

const REMINDERS = [
  'Count the cash received before putting it in the drawer.',
  'Keep the customer’s bill visible on the counter until the change is given.',
  'Never give change before the amount received is confirmed.',
  'Re-scan an item if you are unsure instead of typing the price.',
  'Check expiry dates and the Rx requirement before ringing up restricted items.',
  'Do not leave the drawer open or unattended.',
  'Large bills: check the security features first (see tips below).',
  'Double-check quantities (e.g. 2 strips vs. 1 strip) against the slip.',
  'Wrong total or wrong item? Void according to store procedure and call the supervisor.',
]

/** Payment & Receipt Validator: per-transaction checklist + counterfeit tips + common errors. */
export default function PaymentValidator() {
  const [checked, setChecked] = useState({})
  const [daily, setDaily] = useLocalStorage('validatorDaily', { date: todayKey(), count: 0 })
  
  // Ensure the count is accurate for today
  const today = daily.date === todayKey() ? daily.count : 0
  const done = CHECKS.filter((c) => checked[c.id]).length
  const complete = done === CHECKS.length

  // Optional: Auto-reset the checkboxes if the date changes while the app is open
  useEffect(() => {
    if (daily.date !== todayKey()) {
      setChecked({})
      setDaily({ date: todayKey(), count: 0 })
    }
  }, [daily.date, setDaily])

  const finish = () => {
    setDaily({ date: todayKey(), count: today + 1 })
    setChecked({})
  }

  return (
    <div className="space-y-3">
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-3">
          <div className="flex items-center justify-between">
            <h2 className="card-title text-base">Payment & Receipt Validator</h2>
            <span className="badge badge-outline">{today} validated today</span>
          </div>
          <ul className="space-y-2">
            {CHECKS.map((c) => (
              <li key={c.id}>
                <label className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer ${checked[c.id] ? 'border-primary bg-primary/10' : 'border-base-300'}`}>
                  <input
                    type="checkbox"
                    className="checkbox checkbox-primary mt-0.5"
                    checked={!!checked[c.id]}
                    onChange={(e) => setChecked({ ...checked, [c.id]: e.target.checked })}
                  />
                  <span>
                    <span className="font-medium block">{c.label}</span>
                    <span className="text-xs opacity-60">{c.hint}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <progress className="progress progress-primary w-full" value={done} max={CHECKS.length} />
          
          <div className={`alert text-sm ${complete ? 'alert-success' : 'alert-warning'}`}>
            {complete ? 'All checks done. Transaction is good to complete.' : `${CHECKS.length - done} check(s) remaining before you finish.`}
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            {/* ADDED type="button" */}
            <button type="button" className="btn btn-ghost" onClick={() => setChecked({})}>Reset</button>
            <button type="button" className="btn btn-primary" disabled={!complete} onClick={finish}>Done · next customer</button>
          </div>
        </div>
      </div>

      <CounterfeitTips />

      <div className="collapse collapse-arrow bg-base-100 shadow-sm">
        <input type="checkbox" aria-label="Common cashier errors" />
        <div className="collapse-title font-semibold">Common cashier error reminders</div>
        <div className="collapse-content">
          <ul className="list-disc pl-5 space-y-1.5 text-sm">
            {REMINDERS.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
      </div>
    </div>
  )
}