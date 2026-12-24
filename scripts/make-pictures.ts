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
    img { position: absolute; left: 50%; top: 50%; translate: -50% -50%; }
    .tape { position: absolute; background: var(--kraft), var(--tooth), rgb(197 159 118 / .82); }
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

writeFileSync(
  'public/share.jpg',
  await draw(
    1200,
    630,
    `<img src="${mark}" style="width:360px"><div class="tape" style="left:505px;top:118px;width:190px;height:44px;rotate:-4deg"></div>`,
    'jpeg',
  ),
)
await browser.close()
