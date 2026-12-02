// Placeholder card for features planned in later phases
export default function ComingSoon({ title, phase }) {
  return (
    <div className="card bg-base-100 shadow-sm border border-dashed border-base-300">
      <div className="card-body p-4 flex-row items-center justify-between">
        <span className="font-medium">{title}</span>
        <span className="badge badge-ghost">{phase}</span>
      </div>
    </div>
  )
}
