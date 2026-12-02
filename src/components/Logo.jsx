// App logo. The artwork lives in public/icons/logo.svg (single source of truth,
// also used to generate the PWA icons), so we just reference it here.
const BASE = import.meta.env.BASE_URL

export default function Logo({ size = 32, className = '' }) {
  return (
    <img
      src={`${BASE}icons/logo.svg`}
      width={size}
      height={size}
      alt="MDC Cashier Helper logo"
      className={`rounded-xl ${className}`}
      draggable="false"
    />
  )
}
