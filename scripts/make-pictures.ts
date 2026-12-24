// Draws the icons and the sharing picture (DESIGN.md 9.3 and 19.2) from the
// site's own pieces: the cream mark, the desk colour and the kraft tape of
// styles/materials.css. Nothing from outside. Run: node scripts/make-pictures.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const read = (file: string) => readFileSync(file, 'utf8')
const mark = `data:image/webp;base64,${readFileSync('public/logo/mark-cream.webp').toString('base64')}`
const desk = /--color-desk:\s*(#[0-9a-f]{6})/i.exec(read('styles/tokens.css'))![1]!
const materials = read('styles/materials.css')
const texture = (name: string) => new RegExp(`--${name}: (url\\("[^"]*"\\));`).exec(materials)![1]!

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })

async function draw(width: number, height: number, body: string, type: 'png' | 'jpeg' = 'png') {
  await page.setViewportSize({ width, height })
  await page.setContent(`<!doctype html><style>
    :root { --tooth: ${texture('tooth')}; --kraft: ${texture('kraft-fibres')}; }
    html, body { margin: 0; width: ${width}px; height: ${height}px; overflow: hidden; background: ${desk}; }
    img { position: absolute; left: 50%; top: 50%; translate: -50% -50%; z-index: 2; }
    .tape { position: absolute; }
  </style>${body}`)
  await page.evaluate(() => document.images[0]!.decode())
  return page.screenshot(type === 'jpeg' ? { type, quality: 82 } : { type })
}

// The mark is 299 x 256. Around it at least one star's width stays clear.
const icon = (size: number, share: number) => draw(size, size, `<img src="${mark}" style="width:${Math.round(size * share)}px">`)

mkdirSync('public/icons', { recursive: true })
for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]] as const) {
  writeFileSync(`public/icons/${name}.png`, await icon(size, 0.68))
}

// An .ico file may hold a PNG: 6 bytes of header, 16 of directory, then the file.
const small = await icon(32, 0.94)
const header = Buffer.alloc(22)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(1, 4)
header.writeUInt8(32, 6)
header.writeUInt8(32, 7)
header.writeUInt16LE(1, 10)
header.writeUInt16LE(32, 12)
header.writeUInt32LE(small.length, 14)
header.writeUInt32LE(22, 18)
writeFileSync('public/favicon.ico', Buffer.concat([header, small]))

// The sharing picture: a torn sheet taped over a lined one, with two small
// papers beside them. No words, so nothing on it can go out of date.
const colour = (name: string) => new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(read('styles/tokens.css'))![1]!
const torn = 'polygon(0 0, 100% 0, 100% 97%, 93% 99%, 86% 96%, 77% 98.5%, 69% 96.5%, 60% 99.5%, 51% 96%, 42% 98%, 33% 95.5%, 24% 99%, 15% 96.5%, 7% 98.5%, 0 96%)'
/** A shape at a place, leaning. The shadow is on the outer box so that a torn edge keeps it. */
const piece = (left: number, top: number, width: number, height: number, lean: number, style: string) =>
  `<div style="position:absolute;left:${left}px;top:${top}px;width:${width}px;height:${height}px;rotate:${lean}deg;filter:drop-shadow(0 2px 2px rgb(0 0 0 / .5)) drop-shadow(0 14px 18px rgb(0 0 0 / .4))"><div style="width:100%;height:100%;${style}"></div></div>`
const paper = (fill: string, lines = '') => `background:${lines ? `${lines}, ` : ''}var(--tooth), ${fill}`
const ruled = 'repeating-linear-gradient(transparent 0 37px, rgb(143 166 189 / .22) 37px 39px)'
// The pen drawings of the site (components/paper/Doodle.tsx), read from there.
const doodles = read('components/paper/Doodle.tsx')
function drawing(name: string, left: number, top: number, width: number, stroke: string, lean = -5) {
  const [, box, d] = new RegExp(`\\b${name}: \\{ box: '([^']+)', d: '([^']+)'`).exec(doodles)!
  const [, , across = 1, down = 1] = box!.split(' ').map(Number)
  return `<svg viewBox="${box}" width="${width}" height="${(width * down) / across}" style="position:absolute;left:${left}px;top:${top}px;rotate:${lean}deg;z-index:1;overflow:visible" fill="none" stroke="${stroke}" stroke-width="${(3 * across) / width}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
}
const tape = (left: number, top: number, width: number, lean: number, fill: string) =>
  `<div class="tape" style="left:${left}px;top:${top}px;width:${width}px;height:46px;rotate:${lean}deg;background:${fill}"></div>`
writeFileSync(
  'public/share.jpg',
  await draw(
    1200,
    630,
    [
      piece(300, 70, 600, 480, 3.5, paper(colour('paper-2'), ruled)),
      piece(322, 66, 556, 496, -1.5, `${paper(colour('paper'))};clip-path:${torn}`),
      // A sticky note with its corner turned up, and a ticket with its notches.
      piece(118, 336, 178, 170, -7, `${paper(colour('sticky'))};clip-path:polygon(0 0, 100% 0, 100% 80%, 80% 100%, 0 100%)`),
      piece(248, 458, 36, 36, -7, `background:rgb(27 24 18 / .34);clip-path:polygon(0 0, 100% 0, 0 100%)`),
      piece(74, 134, 208, 104, 6, `background:var(--kraft), var(--tooth), ${colour('kraft')};mask:radial-gradient(circle 14px at 0 50%, transparent 97%, #000) left / 51% 100% no-repeat, radial-gradient(circle 14px at 100% 50%, transparent 97%, #000) right / 51% 100% no-repeat`),
      piece(224, 147, 2, 82, 6, 'background:repeating-linear-gradient(rgb(236 229 216 / .34) 0 7px, transparent 7px 12px)'),
      drawing('spiral', 134, 392, 90, colour('on-sticky')),
      drawing('star', 126, 158, 56, colour('ink')),
      piece(912, 128, 164, 188, 6, `${paper(colour('polaroid'))};box-sizing:border-box;border:12px solid ${colour('polaroid')};border-bottom-width:40px;background:${colour('paper-2')}`),
      drawing('leaf', 966, 154, 56, colour('sage'), 6),
      drawing('heart', 940, 428, 130, colour('rose')),
      tape(292, 66, 160, -38, `var(--kraft), var(--tooth), rgb(201 163 90 / .78)`),
      tape(752, 62, 160, 36, `repeating-linear-gradient(90deg, rgb(236 229 216 / .16) 0 2px, transparent 2px 14px), var(--tooth), rgb(143 166 189 / .62)`),
      tape(930, 106, 120, -5, `var(--kraft), var(--tooth), rgb(197 159 118 / .82)`),
      `<img src="${mark}" style="width:390px">`,
    ].join(''),
    'jpeg',
  ),
)
await browser.close()
