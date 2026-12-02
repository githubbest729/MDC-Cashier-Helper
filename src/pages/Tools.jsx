import { useState } from 'react'
import ChangeCalculator from '../components/ChangeCalculator'
import PaymentValidator from '../components/PaymentValidator'
import CashSlipChecker from '../components/CashSlipChecker'
import Segmented from '../components/Segmented'

/** Cashier Tools tab: Change Calculator | Validator | Cash Slip Checker. */
export default function Tools({ sub = 'calc' }) {
  const [section, setSection] = useState(sub)
  return (
    <div className="space-y-3">
      <Segmented
        items={[
          { id: 'calc', label: '🧮 Change' },
          { id: 'validator', label: '✅ Validator' },
          { id: 'slip', label: '🧾 Slip' },
        ]}
        value={section}
        onChange={setSection}
      />
      {section === 'calc' && <ChangeCalculator />}
      {section === 'validator' && <PaymentValidator />}
      {section === 'slip' && <CashSlipChecker />}
    </div>
  )
}
