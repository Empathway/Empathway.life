import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { emergencyNumbers, helplines, smsHref, textLabel } from '../../content/helplines'
import { helplineProblems, warnStaleHelplines } from '../../lib/release/checks'

const root = join(import.meta.dirname, '../..')
const day = (iso: string, plus: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + plus * 86_400_000)

describe('content/helplines.json', () => {
  it('always has 999 and 112', () => {
    expect(emergencyNumbers.map((n) => n.tel)).toEqual(['999', '112'])
  })

  it.each(helplines)('$id is complete, with an official https source and a matching number', (h) => {
    for (const value of [h.name, h.about, h.hours, h.cost]) expect(value.trim()).not.toBe('')
    for (const url of [h.source, ...(h.otherSources ?? [])]) expect(url).toMatch(/^https:\/\//)
    expect(h.lastChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(h.call ?? h.text).not.toBeNull()
    if (h.call) expect(h.call.display.replaceAll(' ', '')).toBe(h.call.tel)
    if (h.text) expect(h.text.display.replaceAll(' ', '')).toBe(h.text.sms)
  })

  it('writes text links that carry the keyword', () => {
    const text = { display: '50808', sms: '50808', body: 'HELLO' }
    expect(smsHref(text)).toBe('sms:50808?&body=HELLO')
    expect(textLabel(text)).toBe('Text HELLO to 50808')
  })

  it('is the only place a helpline number is typed', () => {
    const numbers = helplines.flatMap((h) => [h.call?.display, h.call?.tel, h.text?.sms]).filter((n) => n && n.length > 3) as string[]
    const sources = ['app/help/page.tsx', 'content/copy.ts', 'components/safety/CrisisNote.tsx', 'components/safety/HelplineCard.tsx', 'components/shell/Footer.tsx', 'components/shell/Header.tsx']
    for (const file of sources) {
      const code = readFileSync(join(root, file), 'utf8')
      for (const number of [...numbers, '999', '112']) expect(code, `${file} contains ${number}`).not.toContain(number)
    }
  })
})

describe('the age of the helpline check, with a faked date', () => {
  const checked = helplines.map((h) => h.lastChecked).sort()[0]!

  it('passes the release check at 45 days and fails it at 46', () => {
    expect(helplineProblems(helplines, day(checked, 45))).toEqual([])
    expect(helplineProblems(helplines, day(checked, 46)).length).toBeGreaterThan(0)
  })

  it('only warns in development and previews, naming each old entry', () => {
    const warn = vi.fn()
    warnStaleHelplines(helplines, day(checked, 45), warn)
    expect(warn).not.toHaveBeenCalled()
    expect(() => warnStaleHelplines(helplines, day(checked, 46), warn)).not.toThrow()
    expect(warn).toHaveBeenCalledOnce()
    expect(warn.mock.calls[0]![0]).toContain('samaritans-ie: last checked 46 days ago')
  })

  it('reads the clock it is given by the system', () => {
    vi.useFakeTimers({ now: day(checked, 90) })
    const warn = vi.fn()
    warnStaleHelplines(helplines, new Date(), warn)
    expect(warn).toHaveBeenCalledOnce()
    vi.useRealTimers()
  })
})
