// Fixed bottom navigation – 5 tabs, big touch targets for one-handed use
const TABS = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'medicine', label: 'Medicine', icon: '💊' },
  { id: 'tools', label: 'Cashier', icon: '🧮' },
  { id: 'shift', label: 'Shift', icon: '🧾' },
  { id: 'practice', label: 'Practice', icon: '🎯' },
]

export default function BottomNav({ tab, onChange }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-base-100 border-t border-base-300 safe-bottom">
      <ul className="max-w-2xl mx-auto grid grid-cols-5">
        {TABS.map((t) => {
          const active = tab === t.id
          return (
            <li key={t.id}>
              <button
                onClick={() => onChange(t.id)}
                aria-current={active ? 'page' : undefined}
                // 👇 ADDED 'relative' HERE
                className={`relative w-full h-16 flex flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors ${
                  active ? 'text-primary' : 'text-base-content/60'
                }`}
              >
                <span className={`text-xl leading-none ${active ? '' : 'grayscale opacity-70'}`}>{t.icon}</span>
                {t.label}
                {/* The indicator will now perfectly center itself above the active button */}
                {active && <span className="absolute top-0 h-0.5 w-10 bg-primary rounded-b" />}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}