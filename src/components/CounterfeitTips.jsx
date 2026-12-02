// Counterfeit tips for Philippine peso bills, based on the BSP "Feel – Look – Tilt" approach.
// General guidance only. Always confirm current features with the Bangko Sentral ng Pilipinas (bsp.gov.ph)
// and follow your store's cash-handling policy.

const STEPS = [
  {
    icon: '✋',
    title: 'FEEL',
    points: [
      'Genuine bills have raised (intaglio) printing on the portrait, numerals and text. Run your thumb over it: it should feel slightly rough.',
      'The paper should feel crisp and firm, not waxy, slick or like ordinary printer paper.',
      'Polymer bills should feel smooth and flexible and have a clear window.',
    ],
  },
  {
    icon: '👀',
    title: 'LOOK',
    points: [
      'Hold the bill against the light: a watermark of the portrait and a security thread should be visible.',
      'See-through registration marks on both sides should line up into a complete design.',
      'Printing should be sharp. Blurry portraits, broken lines or smudged colors are warning signs.',
      'Check that the serial numbers are clear and evenly spaced, and that the two serial numbers match.',
    ],
  },
  {
    icon: '↗️',
    title: 'TILT',
    points: [
      'Tilt the bill: the color-shifting denomination numeral (and other optically variable features) should change color.',
      'The security thread should shift appearance as you tilt it.',
      'A fake often shows no color change, or the change looks painted or flat.',
    ],
  },
]

export default function CounterfeitTips() {
  return (
    <div className="collapse collapse-arrow bg-base-100 shadow-sm">
      <input type="checkbox" aria-label="Counterfeit bill tips" />
      <div className="collapse-title font-semibold">Counterfeit bill tips (Philippine peso)</div>
      <div className="collapse-content space-y-3">
        {STEPS.map((s) => (
          <div key={s.title} className="rounded-xl bg-base-200 p-3">
            <div className="font-bold mb-1">{s.icon} {s.title}</div>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              {s.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        ))}
        <div className="alert alert-warning text-sm">
          <span>
            <b>Suspect bill?</b> Do not argue or accuse the customer. Politely set it aside, call your supervisor and follow
            store procedure. Compare it with a bill you know is genuine of the same denomination.
          </span>
        </div>
        <p className="text-xs opacity-60">
          General tips only. Security features differ between paper and polymer series; check bsp.gov.ph for the latest details.
        </p>
      </div>
    </div>
  )
}
