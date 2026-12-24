import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { pages } from '../../content/copy'
import { site } from '../../content/site'
import { contentSecurityPolicy } from '../../lib/security-headers'
import { inlineScriptHashes } from '../../scripts/csp-hashes'

const root = join(import.meta.dirname, '../..')

it('every page file has its heading in content/copy.ts', () => {
  const routes = readdirSync(join(root, 'app'), { recursive: true, encoding: 'utf8' })
    .filter((file) => /(^|\/)page\.tsx$/.test(file) && !file.includes('['))
    .map((file) => `/${file.replace(/\/?page\.tsx$/, '')}`)
  // /404 is app/not-found.tsx.
  expect([...routes, '/404'].sort()).toEqual(Object.keys(pages).sort())
})

it('fonts stay within 150 KB', () => {
  const dir = join(root, 'public/fonts')
  const total = readdirSync(dir)
    .filter((file) => file.endsWith('.woff2'))
    .reduce((sum, file) => sum + statSync(join(dir, file)).size, 0)
  expect(total).toBeLessThanOrEqual(150 * 1024)
})

it('no team fact has been filled in without the team', () => {
  // Delete this test once the team supplies real values.
  const values = JSON.stringify(site).match(/:"[^"]*"/g)
  expect(values).toBeNull()
})

describe('content security policy', () => {
  it('has no unsafe script source outside development', () => {
    expect(contentSecurityPolicy({ scriptHashes: ['sha256-abc'] })).toContain("script-src 'self' 'sha256-abc';")
    expect(contentSecurityPolicy()).not.toContain('unsafe-eval')
  })

  it('hashes inline scripts only', () => {
    const hashes = inlineScriptHashes('<script src="/a.js"></script><script>a()</script><script type="application/ld+json">{}</script>')
    expect(hashes).toHaveLength(1)
    expect(hashes[0]).toMatch(/^sha256-/)
  })

  it('tokens match DESIGN.md 5.1', () => {
    const css = readFileSync(join(root, 'styles/tokens.css'), 'utf8')
    for (const [name, hex] of [['desk', '#141216'], ['ink', '#ece5d8'], ['sage', '#93b08d'], ['error', '#f0a79c']]) {
      expect(css).toContain(`--color-${name}: ${hex};`)
    }
  })
})
