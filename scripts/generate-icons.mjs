// Regenerates every branding image from public/icons/logo.svg
//   node scripts/generate-icons.mjs      (or: npm run icons)
// Outputs (in public/): favicon.ico, icons/icon-192.png, icons/icon-512.png,
// icons/icon-maskable-512.png, icons/apple-touch-icon.png, og-image.png (1200x630)
import sharp from 'sharp'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pub = (p) => join(root, 'public', p)

const logo = readFileSync(pub('icons/logo.svg'), 'utf8')

// 👇 Added safety checks so the build doesn't silently crash
const defsMatch = logo.match(/<defs>[\s\S]*?<\/defs>/)
const glyphMatch = logo.match(/<g id="glyph">[\s\S]*<\/g>(?=\s*<\/svg>)/)

if (!defsMatch || !glyphMatch) {
  throw new Error("Could not parse logo.svg. Make sure it contains <defs> and <g id='glyph'>.")
}
const defs = defsMatch[0]
const glyph = glyphMatch[0]

const GREEN = '#00843d'
const RED = '#d71920'

/** Square icon. rounded=false → full-bleed (iOS/maskable apply their own mask). */
function iconSvg({ rounded = true, glyphScale = 1 }) {
  const t = (1 - glyphScale) * 256
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}
    <rect width="512" height="512" ${rounded ? 'rx="112"' : ''} fill="url(#mdcGreen)"/>
    <g transform="translate(${t} ${t}) scale(${glyphScale})">${glyph}</g></svg>`
}

const png = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toBuffer()

// ---- PWA icons ----
writeFileSync(pub('icons/icon-192.png'), await png(iconSvg({}), 192))
writeFileSync(pub('icons/icon-512.png'), await png(iconSvg({}), 512))
// Maskable: glyph kept inside the 80% safe zone
writeFileSync(pub('icons/icon-maskable-512.png'), await png(iconSvg({ rounded: false, glyphScale: 0.72 }), 512))
// Apple touch icon: full-bleed square (iOS rounds the corners itself)
writeFileSync(pub('icons/apple-touch-icon.png'), await png(iconSvg({ rounded: false, glyphScale: 0.86 }), 180))

// ---- favicon.ico (PNG-compressed entries: 16, 32, 48) ----
const sizes = [16, 32, 48]
const pngs = await Promise.all(sizes.map((s) => png(iconSvg({}), s)))
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type: icon
header.writeUInt16LE(sizes.length, 4)
let offset = 6 + 16 * sizes.length
const entries = pngs.map((buf, i) => {
  const e = Buffer.alloc(16)
  e.writeUInt8(sizes[i], 0)
  e.writeUInt8(sizes[i], 1)
  e.writeUInt16LE(1, 4) // planes
  e.writeUInt16LE(32, 6) // bpp
  e.writeUInt32LE(buf.length, 8)
  e.writeUInt32LE(offset, 12)
  offset += buf.length
  return e
})
writeFileSync(pub('favicon.ico'), Buffer.concat([header, ...entries, ...pngs]))

// ---- Open Graph / social preview (1200x630) ----
const FONT = "DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif"

// 👇 Moved ${defs} to the root of the SVG for safer rendering
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  ${defs}
  <defs>
    <linearGradient id="bgG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e8f5ed"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${GREEN}"/><stop offset="0.82" stop-color="${GREEN}"/>
      <stop offset="0.82" stop-color="${RED}"/><stop offset="1" stop-color="${RED}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bgG)"/>
  <rect width="1200" height="22" fill="url(#bar)"/>
  <rect y="608" width="1200" height="22" fill="url(#bar)"/>
  <!-- decorative circles -->
  <circle cx="1090" cy="120" r="210" fill="${GREEN}" opacity="0.07"/>
  <circle cx="1130" cy="540" r="150" fill="${RED}" opacity="0.06"/>
  <!-- logo tile -->
  <g transform="translate(90 150) scale(0.66)">
    <rect width="512" height="512" rx="112" fill="url(#mdcGreen)"/>${glyph}</g>
  <text x="470" y="238" font-family="${FONT}" font-size="30" font-weight="700" fill="${RED}" letter-spacing="4">FOR PHARMACY CASHIERS</text>
  <text x="466" y="318" font-family="${FONT}" font-size="78" font-weight="800" fill="#0b3d20">MDC Cashier</text>
  <text x="466" y="402" font-family="${FONT}" font-size="78" font-weight="800" fill="${GREEN}">Helper</text>
  <text x="470" y="470" font-family="${FONT}" font-size="30" fill="#374151">Change calculator, medicine search</text>
  <text x="470" y="512" font-family="${FONT}" font-size="30" fill="#374151">and shift reports. Works offline.</text>
  <text x="90" y="576" font-family="${FONT}" font-size="22" fill="#6b7280">githubbest729.github.io/MDC-Cashier-Helper</text>
</svg>`

writeFileSync(pub('og-image.png'), await sharp(Buffer.from(og), { density: 144 }).resize(1200, 630).png().toBuffer())

console.log('Generated favicon.ico, icon-192, icon-512, icon-maskable-512, apple-touch-icon, og-image')