import { useEffect, useState } from 'react'
import { useLocalStorage } from './lib/storage'
import BottomNav from './components/BottomNav'
import Header from './components/Header'
import Home from './pages/Home'
import Medicine from './pages/Medicine'
import Tools from './pages/Tools'
import Shift from './pages/Shift'
import Practice from './pages/Practice'
import Splash from './components/Splash'

export const APP_VERSION = '1.0.0'

/** Tracks navigator.onLine so the UI can show an offline badge. */
function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

/** Captures the browser's "beforeinstallprompt" so we can offer an Install button. */
function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null)
  const [installed, setInstalled] = useState(
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true,
  )
  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault()
      setPromptEvent(e)
    }
    const onInstalled = () => setInstalled(true)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])
  const install = async () => {
    if (!promptEvent) return
    promptEvent.prompt()
    await promptEvent.userChoice
    setPromptEvent(null)
  }
  return { canInstall: !!promptEvent && !installed, installed, install }
}

export default function App() {
  // nav = current tab + optional sub-section; `n` changes on every jump so pages remount
  const [nav, setNav] = useState({ tab: 'home', sub: undefined, n: 0 })
  const tab = nav.tab
  const go = (t, sub) => setNav((v) => ({ tab: t, sub, n: v.n + 1 }))
  const [theme, setTheme] = useLocalStorage('theme', 'mdc')
  const online = useOnline()
  const installer = useInstallPrompt()

  // Apply theme to <html data-theme="...">
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(theme === 'mdc' ? 'mdcdark' : 'mdc')

  const pages = {
    home: <Home go={go} online={online} installer={installer} />,
    medicine: <Medicine key={nav.n} sub={nav.sub} />,
    tools: <Tools key={nav.n} sub={nav.sub} />,
    shift: <Shift key={nav.n} />,
    practice: <Practice key={nav.n} />,
  }

  return (
    <div className="min-h-full bg-base-200 text-base-content flex flex-col">
      <Header online={online} dark={theme === 'mdcdark'} onToggleTheme={toggleTheme} />
      {/* pb-24 leaves room above the fixed bottom nav */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-3 pt-3 pb-28">{pages[tab]}</main>
      <BottomNav tab={tab} onChange={(t) => (t === tab ? null : go(t))} />
      <Splash />
    </div>
  )
}
