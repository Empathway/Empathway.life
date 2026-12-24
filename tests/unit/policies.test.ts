import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import GlobalError from '../../app/global-error'
import { offlineCss } from '../../components/errors/offlineCss'
import { offlineHtml } from '../../components/errors/offlineHtml'
import { PolicyBody } from '../../components/policies/PolicyBody'
import { approvals } from '../../content/approvals'
import { shared } from '../../content/copy'
import { helplines, smsHref, telHref } from '../../content/helplines'
import { fill, placeholders, policyIds, published, type PolicyId } from '../../content/policies'
import { policyText } from '../../content/policy-text'
import { site, type Site } from '../../content/site'
import { visibleText } from '../../lib/release/checks'

const root = join(import.meta.dirname, '../..')
const content = readFileSync(join(root, 'docs/CONTENT.md'), 'utf8')

/** The quoted block of one numbered section of CONTENT.md. */
function quoted(section: number): string {
  const body = content.split(/^## (?=\d+\. )/m).find((part) => part.startsWith(`${section}. `))!
  return body
    .split('\n')
    .filter((line) => line.startsWith('>'))
    .map((line) => line.slice(2))
    .join('\n')
    .trim()
}

const sections: Record<PolicyId, number> = { about: 7, privacy: 8, terms: 9, accessibility: 10 }
const render = (text: string) => visibleText(renderToStaticMarkup(createElement(PolicyBody, { text })))

/** Every fact supplied, with made-up test values. */
const fillAll = (value: unknown): unknown =>
  value === null ? 'Made up' : Object.fromEntries(Object.entries(value as object).map(([k, v]) => [k, fillAll(v)]))
const complete = fillAll(site) as Site
const inPublic = { preview: false, approved: true, reviewed: true, chat: false }

describe.each(policyIds)('%s', (id) => {
  const wording = quoted(sections[id])

  it('is CONTENT.md, character for character', () => {
    expect(policyText[id]).toBe(wording)
  })

  it('keeps every bracket on the page while the facts are missing', () => {
    const shown = render(fill(id, site))
    const brackets = placeholders(wording)
    expect(brackets.length).toBeGreaterThan(0)
    for (const bracket of brackets) expect(shown).toContain(bracket)
  })

  it('has no bracket left in public', () => {
    for (const facts of [site, complete]) {
      const text = published(id, { ...inPublic, site: facts })
      if (text !== null) expect(placeholders(text)).toEqual([])
    }
  })
})

describe('what public shows', () => {
  it('nothing of a policy with facts missing, approved or not', () => {
    for (const id of ['privacy', 'terms', 'accessibility'] as const) expect(published(id, { ...inPublic, site })).toBeNull()
  })

  it('no legal page without approval', () => {
    for (const id of ['privacy', 'terms'] as const) {
      expect(published(id, { ...inPublic, site: complete, approved: false })).toBeNull()
      expect(published(id, { ...inPublic, site: complete })).not.toBeNull()
    }
  })

  it('only the ready parts of About', () => {
    const text = published('about', { ...inPublic, site })!
    expect(text).toContain('## What it isn\'t')
    expect(text).not.toMatch(/Who we are|Talk it through|Who checked it|paid for|Talk to us/)
    const filled = published('about', { ...inPublic, site: complete })!
    expect(filled).toContain('Who checked it')
    expect(filled).not.toContain('Delete this whole section')
    expect(published('about', { ...inPublic, site: complete, reviewed: false })).not.toContain('Who checked it')
  })

  it('asks for approval of Privacy and Terms, and has none', () => {
    for (const id of ['privacy', 'terms']) {
      expect(approvals.find((entry) => entry.id === id)).toMatchObject({ approvedBy: null, approvedOn: null })
    }
  })
})

describe.each([
  ['the offline page', offlineHtml(false)],
  ['the global error page', renderToStaticMarkup(createElement(GlobalError))],
])('%s', (_, html) => {
  it('writes out every helpline, with Get help now before the other links', () => {
    for (const line of helplines) {
      if (line.call) expect(html).toContain(`href="${telHref(line.call)}"`)
      if (line.text) expect(html.replace(/&(amp|#38);/g, '&')).toContain(`href="${smsHref(line.text)}"`)
    }
    expect(html.indexOf(shared.header.skip)).toBeLessThan(html.indexOf(shared.header.helpNow))
    expect(html.indexOf(shared.header.helpNow)).toBeLessThan(html.indexOf(shared.header.homeLabel))
  })

  it('needs nothing from outside', () => {
    expect(html).not.toMatch(/(src|href)="https?:|url\(|@import/)
  })
})

it('the offline page has no script, and its colours are the site colours', () => {
  expect(offlineHtml(false)).not.toMatch(/<script|\son\w+=|rel="stylesheet"/)
  const tokens = readFileSync(join(root, 'styles/tokens.css'), 'utf8')
  const copied = [...offlineCss.matchAll(/(--color-[a-z0-9-]+):(#[0-9a-f]{6})/g)]
  expect(copied.length).toBeGreaterThan(5)
  for (const [, name, hex] of copied) expect(tokens).toContain(`${name}: ${hex};`)
})
