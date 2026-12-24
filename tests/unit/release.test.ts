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
    for (const [name, data] of Object.entries(files)) writeFileSync(join(dir, 'content/chat', name), JSON.stringify(data))
    return dir
  }
  const by = { approvedBy: 'test reviewer', approvedOn: '2027-01-01' }

  it('is off when the files are missing', () => {
    expect(chatApproval(root({})).approved).toBe(false)
  })

  it('is off if one reply is unsigned or test words remain', () => {
    expect(chatApproval(root({ 'safety.json': by, 'r.json': [by, { approvedBy: null }] })).approved).toBe(false)
    expect(chatApproval(root({ 'safety.json': { ...by, level2: ['test-level-2'] }, 'r.json': [by] })).approved).toBe(false)
  })

  it('is on only when everything is signed', () => {
    expect(chatApproval(root({ 'safety.json': by, 'r.json': { replies: [by] } }))).toEqual({ approved: true, problems: [] })
  })
})
