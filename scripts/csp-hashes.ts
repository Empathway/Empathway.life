// Adds a per-page Content-Security-Policy, with the hashes of that page's inline
// scripts, to the headers Next.js serves (routes-manifest.json).
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { contentSecurityPolicy } from '../lib/security-headers.ts'

/** sha256 of every inline script that the browser would run. */
export function inlineScriptHashes(html: string): string[] {
  const hashes = new Set<string>()
  for (const [, attributes = '', body = ''] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attributes) || body === '') continue
    if (/type="application\/(ld\+)?json"/.test(attributes)) continue
    hashes.add(`sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}`)
  }
  return [...hashes]
}

type HeaderRule = { source: string; regex: string; headers: { key: string; value: string }[] }

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const rule = (source: string, regex: string, hashes: string[]): HeaderRule => ({
  source,
  regex,
  headers: [{ key: 'Content-Security-Policy', value: contentSecurityPolicy({ scriptHashes: hashes }) }],
})

export function addCspHashes(distDir: string): void {
  const read = <T>(file: string) => JSON.parse(readFileSync(join(distDir, file), 'utf8')) as T
  const prerender = read<{ routes: Record<string, unknown> }>('prerender-manifest.json')
  const manifest = read<{ headers: (HeaderRule & { cspHashes?: true })[] }>('routes-manifest.json')
  const pages = read<Record<string, string>>('server/app-paths-manifest.json')

  // A page made on request cannot be hashed ahead of time, so it must not exist.
  const dynamic = Object.keys(pages)
    .filter((key) => key.endsWith('/page'))
    .map((key) => key.slice(0, -'/page'.length) || '/')
    .filter((route) => !(route in prerender.routes) && !route.includes('['))
  if (dynamic.length > 0) {
    throw new Error(`These pages are not static, so the CSP would block their scripts: ${dynamic.join(', ')}`)
  }

  const htmlFile = (route: string) => join(distDir, 'server', 'app', `${route === '/' ? '/index' : route}.html`)
  const added: HeaderRule[] = []

  // Unknown addresses get the not-found page, so the catch-all carries its hashes.
  added.push(rule('/:path*', '^(?:/.*)?$', inlineScriptHashes(readFileSync(htmlFile('/_not-found'), 'utf8'))))

  // The server's one function answers with data, never with a script.
  added.push(rule('/api/:path*', '^/api(?:/.*)?$', []))

  for (const route of Object.keys(prerender.routes).sort()) {
    // No HTML file: /offline, /sw.js and the like. They have no inline script,
    // so they must not keep the not-found page's hashes.
    const hashes = existsSync(htmlFile(route)) ? inlineScriptHashes(readFileSync(htmlFile(route), 'utf8')) : []
    added.push(rule(route, route === '/' ? '^/$' : `^${escape(route)}(?:/)?$`, hashes))
  }

  manifest.headers = [
    ...manifest.headers.filter((entry) => !entry.cspHashes),
    ...added.map((entry) => ({ ...entry, cspHashes: true as const })),
  ]
  writeFileSync(join(distDir, 'routes-manifest.json'), JSON.stringify(manifest))
  console.log(`CSP script hashes added for ${added.length - 2} addresses in ${distDir}`)
}
