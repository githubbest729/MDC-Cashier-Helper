import { useLocalStorage } from '../lib/storage'

// General return/exchange guidance for a pharmacy counter. This is NOT official Mercury Drug policy;
// store rules differ and change, so always confirm with your supervisor or the current store manual.
const SECTIONS = [
  {
    title: 'Basic steps',
    items: [
      'Greet the customer and ask what the problem is (wrong item, wrong quantity, damaged, expired, change of mind).',
      'Ask for the original official receipt and check the date, item and amount.',
      'Inspect the item: sealed, unused, correct batch, no damage caused by the customer.',
      'Call your supervisor/pharmacist for approval before touching the POS.',
      'Process the return or exchange as your supervisor directs and record the reason.',
      'Return the refund or exchange item together with the new receipt, and keep the documents for end-of-shift reporting.',
    ],
  },
  {
    title: 'Usually allowed (with approval)',
    items: [
      'Wrong item given or wrong quantity rung up by the store.',
      'Item defective, damaged or expired when sold.',
      'Duplicate charge or wrong amount entered at the counter.',
    ],
  },
  {
    title: 'Usually NOT allowed / needs extra caution',
    items: [
      'Medicines that have already left the store for a change of mind. Safety rules apply.',
      'Opened, used or partially consumed products.',
      'Items needing cold storage or where the seal or packaging was broken.',
      'Prescription or restricted drugs. Always escalate to the pharmacist.',
      'No receipt or a receipt from another branch. Escalate to the supervisor.',
    ],
  },
  {
    title: 'What to record',
    items: [
      'Date and time, receipt number, item and quantity.',
      'Reason for the return or exchange.',
      'Name of the approving supervisor/pharmacist.',
      'Refund amount and payment method (match the original payment method).',
    ],
  },
]

export default function ReturnExchange() {
  const [note, setNote] = useLocalStorage('returnNote', '')
  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body p-4 gap-2">
        <h2 className="card-title text-base">Return / Exchange quick reference</h2>
        <div className="alert alert-info text-xs">
          General guide only, not official policy. Follow your branch rules and ask your supervisor when unsure.
        </div>
        {SECTIONS.map((s, i) => (
          <div key={s.title} className="collapse collapse-arrow bg-base-200">
            <input type="checkbox" defaultChecked={i === 0} aria-label={s.title} />
            <div className="collapse-title font-medium text-sm">{s.title}</div>
            <div className="collapse-content">
              <ul className="list-disc pl-5 space-y-1 text-sm">
                {s.items.map((it) => <li key={it}>{it}</li>)}
              </ul>
            </div>
          </div>
        ))}
        <label className="form-control mt-1">
          <span className="label-text mb-1">My branch's own rules (saved on this device)</span>
          <textarea
            className="textarea textarea-bordered h-24"
            placeholder="e.g. Return window, who approves, forms to fill in…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
      </div>
    </div>
  )
}
