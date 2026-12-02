import Logo from './Logo'

// Top app bar: logo + title, offline badge, dark mode toggle
export default function Header({ online, dark, onToggleTheme }) {
  return (
    <header className="sticky top-0 z-30 bg-primary text-primary-content safe-top shadow">
      {/* thin red accent line under the green bar */}
      <div className="max-w-2xl mx-auto flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2 min-w-0">
          <Logo size={32} />
          <div className="font-bold text-lg tracking-tight truncate">MDC Cashier Helper</div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`badge badge-sm border-0 ${online ? 'bg-white/20 text-white' : 'badge-warning'}`}>
            {online ? 'Online' : 'Offline'}
          </span>
          <button
            className="btn btn-ghost btn-sm btn-circle text-lg"
            onClick={onToggleTheme}
            aria-label="Toggle dark mode"
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
      <div className="h-1 bg-accent" />
    </header>
  )
}
