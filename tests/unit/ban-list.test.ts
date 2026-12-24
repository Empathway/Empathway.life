import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * The parts of DESIGN.md 21 that can be read from the source. What the browser
 * draws (gradients, corners, glow, emoji, endless motion) is checked in
 * tests/e2e/checks.ts.
 */
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(dir, entry.name)) : /\.(tsx?|css|json)$/.test(entry.name) ? [join(dir, entry.name)] : [],
  )

const source = ['app', 'components', 'lib', 'styles', 'content'].flatMap(files).map((file) => ({
  file,
  // Comments may name what is banned.
  text: readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, ''),
}))

const banned: [string, RegExp][] = [
  ['random looks (13.3: use seededTilt)', /Math\.random\(/],
  ['scroll hijacking', /addEventListener\(\s*['"](wheel|touchmove)['"][^)]*passive:\s*false|scroll-snap-type/],
  ['glass', /backdrop-filter|backdrop-blur/],
  ['blurred blobs', /filter:\s*blur\(/],
  ['gradient text', /background-clip:\s*text/],
  ['endless animation', /animation[^;{]*\binfinite\b/],
  ['particles or shaders', /getContext\(\s*['"]webgl|<canvas/],
  ['icon packs', /lucide|heroicons|react-icons|font-?awesome/i],
  ['carousels and marquees', /<marquee|carousel/i],
  ['emoji', /(?![©®™])\p{Extended_Pictographic}/u],
  ['stock phrases', /get started|unlock your|empower|happy users/i],
]

describe('the ban list, in the source', () => {
  it('reads the source', () => expect(source.length).toBeGreaterThan(80))

  it.each(banned)('has no %s', (_, pattern) => {
    expect(source.filter((s) => pattern.test(s.text)).map((s) => s.file)).toEqual([])
  })
})
