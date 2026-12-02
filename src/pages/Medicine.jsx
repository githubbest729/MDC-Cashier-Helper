import { useMemo, useState } from 'react'
import { MEDICINES } from '../data/medicines'
import { useLocalStorage } from '../lib/storage'
import Segmented from '../components/Segmented'
import Trainer from '../components/Trainer'
import BarcodeScannerModal from '../components/BarcodeScannerModal'

/** Medicine tab: Quick Search + Familiarization Trainer. `sub` lets Home deep-link a section. */
export default function Medicine({ sub = 'search' }) {
  const [section, setSection] = useState(sub)
  return (
    <div className="space-y-3">
      <Segmented
        items={[
          { id: 'search', label: '🔎 Search' },
          { id: 'trainer', label: '🎓 Trainer' },
        ]}
        value={section}
        onChange={setSection}
      />
      {section === 'search' ? <MedicineSearch /> : <Trainer />}
    </div>
  )
}

/** Quick Medicine Search (brand, generic, or barcode). */
function MedicineSearch() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [recent, setRecent] = useLocalStorage('recentMeds', [])
  const [isScannerOpen, setIsScannerOpen] = useState(false)

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    
    // If search is empty, show all medicines (up to 30) so the page isn't blank
    if (!s) return MEDICINES.slice(0, 30) 

    return MEDICINES.filter(
      (m) =>
        m.brand.toLowerCase().includes(s) ||
        m.generic.toLowerCase().includes(s) ||
        m.ingredient.toLowerCase().includes(s) ||
        m.barcode.includes(s),
    ).slice(0, 30)
  }, [q])

  // Remember the last 8 opened medicines for the Home tab
  const select = (m) => {
    setOpen(m)
    setRecent([m.id, ...recent.filter((id) => id !== m.id)].slice(0, 8))
  }

  // Callback when a barcode is successfully scanned
  const handleScan = (scannedText) => {
    setQ(scannedText)
    setOpen(null)
  }

  return (
    <div className="space-y-3">
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4 gap-3">
          <h2 className="card-title text-base">Quick Medicine Search</h2>
          
          <div className="flex gap-2">
            <input
              className="input input-bordered input-xl flex-1"
              type="search"
              placeholder="Brand, generic, or barcode"
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setOpen(null)
              }}
            />
            <button
              type="button" // 👈 Added
              onClick={() => setIsScannerOpen(true)}
              className="btn btn-square btn-primary"
              title="Scan Barcode with Camera"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H5v3a1 1 0 01-2 0V4zm14-1a1 1 0 011 1v4a1 1 0 01-2 0V5h-3a1 1 0 010-2h4zM4 15a1 1 0 011 1v3h3a1 1 0 010 2H4a1 1 0 01-1-1v-4a1 1 0 011-1zm16 0a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h3v-3a1 1 0 011-1z" />
              </svg>
            </button>
          </div>
          
          <p className="text-xs opacity-60">Sample data for training only. Confirm with the pharmacist.</p>
        </div>
      </div>

      {/* Scanner Modal */}
      {isScannerOpen && (
        <BarcodeScannerModal
          onClose={() => setIsScannerOpen(false)}
          onScan={handleScan}
        />
      )}

      {open ? (
        <MedicineDetail m={open} onBack={() => setOpen(null)} />
      ) : (
        <>
          {q && results.length === 0 && <p className="text-center opacity-60 py-6">No medicine found.</p>}
          
          <ul className="space-y-2">
            {results.map((m) => (
              <li key={m.id}>
                <button
                  type="button" // 👈 Added
                  onClick={() => select(m)}
                  className="w-full text-left card bg-base-100 shadow-sm active:scale-[0.99] transition"
                >
                  <div className="card-body p-3 flex-row items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{m.brand}</div>
                      <div className="text-sm opacity-70 truncate">{m.generic}</div>
                    </div>
                    <span className={`badge ${m.rx ? 'badge-error' : 'badge-success'} badge-outline shrink-0`}>
                      {m.rx ? 'Rx' : 'OTC'}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function MedicineDetail({ m, onBack }) {
  const rows = [
    ['Generic name', m.generic],
    ['Active ingredient', m.ingredient],
    ['Common uses', m.uses],
    ['Category', m.category],
    ['Barcode', m.barcode],
  ]
  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body p-4 gap-3">
        <button type="button" className="btn btn-ghost btn-xs self-start" onClick={onBack}>← Back to results</button> {/* 👈 Added */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-xl font-bold">{m.brand}</h3>
          <span className={`badge ${m.rx ? 'badge-error' : 'badge-success'}`}>
            {m.rx ? 'Prescription required' : 'No prescription'}
          </span>
        </div>
        <dl className="divide-y divide-base-300">
          {rows.map(([k, v]) => (
            <div key={k} className="py-2">
              <dt className="text-xs uppercase opacity-60">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="alert alert-warning text-sm">
          <span>
            <strong>Important notes:</strong> {m.notes}
          </span>
        </div>
      </div>
    </div>
  )
}