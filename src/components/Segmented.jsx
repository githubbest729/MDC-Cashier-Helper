// Segmented control used for sub-sections inside a tab (e.g. Search | Trainer)
export default function Segmented({ items, value, onChange }) {
  return (
    <div role="tablist" className="tabs tabs-boxed bg-base-100 shadow-sm p-1 grid" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map((it) => (
        <button
          key={it.id}
          role="tab"
          aria-selected={value === it.id}
          onClick={() => onChange(it.id)}
          className={`tab h-11 text-sm font-medium ${value === it.id ? 'tab-active !bg-primary !text-primary-content' : ''}`}
        >
          {it.label}
        </button>
      ))}
    </div>
  )
}
