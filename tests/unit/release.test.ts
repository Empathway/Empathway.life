import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { chatApproval } from '../../lib/release/approvals'
import {
  helplineProblems,
  imageProblems,
  missingSiteValues,
  textProblems,
  unapproved,
  visibleText,
  waitlistProblems,
} from '../../lib/release/checks'
import { scanText } from '../../lib/release/text-scan'
import { isProductionRelease, printSections } from '../../lib/release/gate'
import { readFileSync } from 'node:fs'

describe('visible text', () => {
  it.each(['Call [name]', 'Who? [DECIDE]', 'Number [check]', 'Lorem ipsum dolor', 'one ] bracket'])('rejects %s', (text) => {
    expect(textProblems(text, 'x')).toHaveLength(1)
  })

  it('accepts ordinary words', () => {
    expect(textProblems('Explore (quietly) and decide.', 'x')).toEqual([])
  })

  it('reads text and labels, not scripts, styles or comments', () => {
    const html = `<head><title>T</title><meta name="description" content="D [a]"></head><body><!-- [b] -->
      <style>.x[data]{}</style><script>self.x=[1]</script><p class="w-[3px]">Hi <em>the</em>re</p>
      <img alt="A &#91;c&#93;" src="/x.png"><input placeholder="P"></body>`
    expect(visibleText(html)).toBe('T Hi there D [a] A [c] P')
  })

  it('finds brackets in a built page, a script and a content file', () => {
    const root = mkdtempSync(join(tmpdir(), 'scan-'))
    mkdirSync(join(root, '.next/server/app'), { recursive: true })
    mkdirSync(join(root, '.next/static'), { recursive: true })
    mkdirSync(join(root, 'content'), { recursive: true })
    writeFileSync(join(root, '.next/server/app/about.html'), '<p>We are [names].</p>')
    writeFileSync(join(root, '.next/static/a.js'), 'const a=["[CHECK]"]')
    writeFileSync(join(root, 'content/x.json'), '{"a":["lorem"]}')
    expect(scanText(root)).toHaveLength(3)
  })

  it('fails when nothing has been built', () => {
    expect(scanText(mkdtempSync(join(tmpdir(), 'scan-')))[0]).toMatch(/No built pages/)
  })
})

describe('release conditions', () => {
  it('lists each missing site value', () => {
    expect(missingSiteValues({ a: null, b: { c: '', d: 'ok' } })).toEqual([
      'content/site.json: a is missing',
      'content/site.json: b.c is missing',
    ])
  })

  it('needs a name and a date for each approval', () => {
    expect(unapproved([{ id: 'ground', approvedBy: 'N', approvedOn: null }])).toHaveLength(1)
    expect(unapproved([])).toHaveLength(1)
  })

  it('allows a helpline check 45 days old and no older', () => {
    const today = new Date('2027-03-01T12:00:00Z')
    expect(helplineProblems([{ id: 'a', lastChecked: '2027-01-15' }], today)).toEqual([])
    expect(helplineProblems([{ id: 'a', lastChecked: '2027-01-14' }], today)).toHaveLength(1)
    expect(helplineProblems([{ id: 'a', lastChecked: 'soon' }], today)).toHaveLength(1)
    expect(helplineProblems([], today)).toHaveLength(1)
  })

  it('wants a full credit for each image', () => {
    const credit = { file: 'a.webp', credit: 'N', licence: 'L', source: '' }
    expect(imageProblems(['a.webp', 'b.png'], [credit])).toHaveLength(2)
    expect(imageProblems(['a.webp'], [{ ...credit, source: 'S' }])).toEqual([])
  })

  it('refuses a waitlist without a database', () => {
    expect(waitlistProblems('on', false)).toHaveLength(1)
    expect(waitlistProblems(undefined, false)).toEqual([])
  })
})

describe('chat approval', () => {
  const root = (files: Record<string, unknown>) => {
    const dir = mkdtempSync(join(tmpdir(), 'chat-'))
    mkdirSync(join(dir, 'content/chat'), { recursive: true })
    mkdirSync(join(dir, 'tests/safety/reviewer'), { recursive: true })
    for (const [name, data] of Object.entries(files)) {
      const path = name === 'messages.json' ? 'tests/safety/reviewer' : name === 'chat-matching.json' ? 'content' : 'content/chat'
      writeFileSync(join(dir, path, name), JSON.stringify(data))
    }
    return dir
  }
  // Made-up words only.
  const by = { approvedBy: 'test reviewer', approvedOn: '2027-01-01' }
  const safety = {
    ...by,
    language: 'en',
    softerSentence: 'made-up sentence',
    level2: ['qq-made-up'],
    level2AboutSomeoneElse: ['qq-other'],
    level1: ['qq-heavy'],
    expansions: {},
    spellingVariants: {},
  }
  const messages = { ...by, level2: Array(100).fill('a qq-made-up message'), ordinary: Array(100).fill('plain words') }
  const complete = { 'safety.json': safety, 'r.json': { replies: [by] }, 'messages.json': messages, 'chat-matching.json': { ...by, feelings: {} } }
  const problems = (change: Record<string, unknown>) => chatApproval(root({ ...complete, ...change })).problems

  it('is off when the files are missing', () => {
    expect(chatApproval(root({})).approved).toBe(false)
  })

  it('is off while the word lists that pick a reply are unsigned', () => {
    expect(problems({ 'chat-matching.json': { approvedBy: null, approvedOn: null, feelings: {} } })).toEqual([
      'content/chat-matching.json: the word lists that pick a reply are not approved',
    ])
  })

  it('is on only when everything is signed and every test message passes', () => {
    expect(chatApproval(root(complete))).toEqual({ approved: true, problems: [] })
  })

  it('is off if one reply is unsigned, lists are empty or test words remain', () => {
    expect(problems({ 'r.json': [by, { approvedBy: null }] })).toHaveLength(1)
    expect(problems({ 'safety.json': { ...safety, level1: [] } })).toHaveLength(1)
    expect(problems({ 'safety.json': { ...safety, level1: ['test-level-1'] } })).toHaveLength(1)
    expect(problems({ 'safety.json': { ...safety, approvedBy: null } })).toHaveLength(1)
  })

  it('is off while waiting for test messages, or with too few, or if one is missed', () => {
    const empty = { approvedBy: null, approvedOn: null, level2: [], ordinary: [] }
    expect(problems({ 'messages.json': empty })).toEqual([expect.stringContaining('waiting for the reviewer')])
    expect(problems({ 'messages.json': { ...messages, ordinary: ['one'] } })).toHaveLength(1)
    expect(problems({ 'messages.json': { ...messages, approvedBy: null } })).toHaveLength(1)
    const missed = { ...messages, level2: [...messages.level2, 'not in any list'] }
    expect(problems({ 'messages.json': missed })).toEqual([expect.stringMatching(/^1 level 2 test messages/)])
  })

  it('reports a broken file instead of stopping the build', () => {
    const dir = root(complete)
    writeFileSync(join(dir, 'content/chat/safety.json'), '{')
    expect(chatApproval(dir).problems).toContain('content/chat/safety.json cannot be read')
  })
})

describe('a production build is held back', () => {
  it('only the host\'s production deployment counts as a release', () => {
    expect(isProductionRelease({ VERCEL_ENV: 'production' })).toBe(true)
    for (const value of [undefined, '', 'preview', 'development', 'Production']) {
      expect(isProductionRelease({ VERCEL_ENV: value })).toBe(false)
    }
  })

  it('counts every problem it prints', () => {
    expect(printSections([['A', []], ['B', ['one', 'two']], ['C', ['three']]])).toBe(3)
    expect(printSections([['A', []]])).toBe(0)
  })

  it('the build script stops a production build that has problems, with no way round', () => {
    const build = readFileSync('scripts/build.ts', 'utf8')
    expect(build).toContain('if (isProductionRelease(process.env)) {')
    expect(build).toContain('process.exit(1)')
    // The check cannot be skipped by a setting.
    expect(build).not.toMatch(/SKIP|FORCE|BYPASS/i)
  })
})
