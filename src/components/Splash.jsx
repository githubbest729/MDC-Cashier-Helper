import { useEffect, useState } from 'react'
import Logo from './Logo'

/**
 * Splash / loading screen shown briefly on app launch, then fades out.
 * Mirrors the static splash in index.html so there is no blank flash.
 */
export default function Splash({ ms = 900 }) {
  const [phase, setPhase] = useState('show') // show → fade → gone

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('fade'), ms)
    const t2 = setTimeout(() => setPhase('gone'), ms + 350)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [ms])

  if (phase === 'gone') return null
  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-primary text-primary-content transition-opacity duration-300 ${
        phase === 'fade' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <Logo size={112} className="shadow-2xl" />
      <div className="text-2xl font-extrabold tracking-tight">MDC Cashier Helper</div>
      <div className="text-sm opacity-80">Loading…</div>
      <span className="loading loading-dots loading-md" />
    </div>
  )
}
