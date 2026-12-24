import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import matching from '../../content/chat-matching.json' with { type: 'json' }
import page from '../../content/chat-page.json' with { type: 'json' }
import { shared } from '../../content/copy'
import { helplines } from '../../content/helplines'
import { AFTER_CRISIS, newConversation, take, words, type Helper, type Reply, type Turn } from '../../lib/chat/conversation'
import { createHelper, replies } from '../../lib/chat/helper'
import { createMatcher, FEELINGS, TOPICS } from '../../lib/chat/match'
import { initialSafetyState } from '../../lib/chat/safety'
import { chatApproval, matchingApproval, replyApproval } from '../../lib/release/approvals'
import { lists } from '../safety/fixtures'

const root = join(import.meta.dirname, '../..')
const read = (file: string) => readFileSync(join(root, file), 'utf8')
const content = read('docs/CONTENT.md')
const design = read('DESIGN.md')
const section3 = content.slice(content.indexOf('## 3. Talk'), content.indexOf('## 4. Reset'))

/** Every written line in content/chat/, read from the files themselves so a later edit is checked too. */
const files = readdirSync(join(root, 'content/chat')).filter((name) => name.endsWith('.json') && name !== 'safety.json')
const written = files.flatMap((name) =>
  (JSON.parse(read(`content/chat/${name}`)).replies as (Reply & { lead?: string })[]).map((reply) => ({ file: name, ...reply })),
)

const WHY = /\bwhy\b/i
const CLAIMS = /\bI (understand|feel|care|am here|know how)\b|\bI'?m (here|sorry|glad)\b/i

describe('content/chat/', () => {
  it.each(written)('$id keeps the reply rules', ({ text, lead }) => {
    const all = lead ? `${lead} ${text}` : text
    // "How this works" is page text, not a reply: each paragraph is held to the same limits.
    expect(words(all)).toBeLessThanOrEqual(35)
    expect(all.split('?').length - 1).toBeLessThanOrEqual(1)
    expect(all).not.toMatch(WHY)
    expect(all).not.toMatch(CLAIMS)
    expect(all).not.toContain('!')
    expect(all).not.toMatch(/[[\]]/)
  })

  it.each(written)('$id is copied from CONTENT.md section 3 and not approved', (reply) => {
    expect(section3).toContain(reply.lead ? `**${reply.lead}** ${reply.text}` : `"${reply.text}"`)
    expect(reply.approvedBy).toBeNull()
    expect(reply.approvedOn).toBeNull()
  })

  it('has every line of section 3', () => {
    const table = [...section3.matchAll(/^\| [A-Z][^|]* \| (".*") \|$/gm)].map((m) => m[1]!)
    const listed = [...section3.matchAll(/^- (?:Reflect|Ask): (.*)$|^\*\*[^*]+:\*\* (.*)$/gm)].map((m) => m[1] ?? m[2]!)
    const inDocument = [...table, ...listed].flatMap((line) => [...line.matchAll(/"(.*?)"(?=\s*(?:·|$))/g)].map((m) => m[1]!))
    expect(replies.map((reply) => reply.text).sort()).toEqual(inDocument.sort())
  })

  it('has no line twice and no id twice', () => {
    expect(new Set(written.map((r) => r.id)).size).toBe(written.length)
    expect(new Set(written.map((r) => r.text)).size).toBe(written.length)
  })

  it('has at least 4 reflect and 3 ask lines for each feeling, and 2 for each topic', () => {
    for (const feeling of FEELINGS) {
      expect(replies.filter((r) => r.type === 'reflect' && r.feelings.includes(feeling)).length).toBeGreaterThanOrEqual(4)
      expect(replies.filter((r) => r.type === 'ask' && r.feelings.includes(feeling)).length).toBeGreaterThanOrEqual(3)
    }
    for (const topic of TOPICS) expect(replies.filter((r) => r.topics.includes(topic)).length).toBeGreaterThanOrEqual(2)
  })

  it('names the Samaritans number from content/helplines.json', () => {
    const number = helplines.find((line) => line.id.startsWith('samaritans'))!.call!.display
    expect(replies.find((r) => r.type === 'level1')!.text).toContain(number)
  })

  it('is reported as unapproved by the release check, and keeps chat off', () => {
    const problems = replyApproval(root).problems
    for (const name of files) expect(problems.join('\n')).toContain(`content/chat/${name}`)
    expect(chatApproval(root).approved).toBe(false)
    expect(matchingApproval(root).problems).toEqual(['content/chat-matching.json: the word lists that pick a reply are not approved'])
    expect(read('lib/release/gate.ts')).toContain("['Chat replies', [...replies.problems, ...matching.problems]]")
    expect(read('scripts/launch-check.ts')).toContain('releaseSections(root, env)')
  })
})

describe('the page words', () => {
  const documents = [content, design, read('docs/BUILD-GUIDE.md'), shared.crisis.reply].join('\n').replace(/\*\*|`/g, '')
  const strings = Object.values(page).flat()

  it.each(strings)('"%s" is in the documents', (text) => {
    expect(documents.includes(text), text).toBe(true)
    expect(words(text)).toBeLessThanOrEqual(35)
    expect(text).not.toContain('!')
  })
})

/** A deterministic mix of messages, so a failure can be repeated. */
function* messages(seed: number, extra: string[] = []) {
  const pool = [
    ...Object.values(matching.feelings).flat().map((word) => `so ${word} today`),
    ...Object.values(matching.topics).flat().map((word) => `it is about ${word}`),
    'anxious', 'anxious and exams', 'sad and I cannot sleep', 'mostly my chest', 'hmm', 'bye', 'thank you',
    'are you real', 'what medication should I take', 'you are useless', ...page.openingSlips, ...page.replySlips,
    ...extra,
  ]
  let state = seed
  for (;;) {
    state = (state * 48271) % 2147483647
    yield pool[state % pool.length]!
  }
}

function talk(helper: Helper, texts: string[], safety = initialSafetyState()) {
  let conversation = newConversation(safety)
  return texts.map((text) => {
    const result = take(helper, conversation, text)
    conversation = result.conversation
    return { ...result, text }
  })
}

const helper = createHelper(lists)
const linesOf = (turns: { turn: Turn }[]) => turns.flatMap((t) => t.turn.lines)

describe('the rules that choose a reply', () => {
  it('runs the safety check first on every message, and chooses nothing at level 2', () => {
    const order: string[] = []
    const spied: Helper = {
      ...helper,
      check: vi.fn((text: string) => (order.push('check'), helper.check(text))),
      match: vi.fn((text: string) => (order.push('match'), helper.match(text))),
    }
    talk(spied, ['so sad', 'test-level-2 and so sad', ''])
    expect(order).toEqual(['check', 'match', 'check', 'check', 'match'])
  })

  it('answers level 2 with the crisis reply only, even as the first message', () => {
    const [first, again] = talk(helper, ['test-level-2 I am anxious', 'test-level-2'])
    expect(first!.turn).toEqual({ lines: [{ id: 'crisis', text: shared.crisis.reply }], tool: null, resetLink: false, helpLink: false })
    expect(first!.conversation.safety.wording).toBe('standard')
    // Not said a second time: the card is shown in full again.
    expect(again!.turn.lines).toEqual([])
    expect(again!.conversation.safety.compact).toBe(false)
  })

  it('asks nothing and offers nothing once level 2 has been reached', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const source = messages(seed, ['test-level-1-alpha', 'test-someone-else'])
      const turns = talk(helper, ['test-level-2', ...Array.from({ length: 30 }, () => source.next().value!)])
      for (const { turn, level } of turns.slice(1)) {
        expect(turn.tool).toBeNull()
        for (const line of turn.lines) {
          expect([...AFTER_CRISIS, 'not-a-person-01', 'medical-01']).toContain(line.id)
          expect(line.text).not.toContain('?')
        }
        if (level !== 2) expect(turn.helpLink).toBe(true)
      }
    }
  })

  it('never repeats a line and keeps every message within the limits', () => {
    for (let seed = 1; seed <= 400; seed++) {
      const source = messages(seed, seed % 2 ? ['test-level-1-alpha'] : seed % 3 ? ['test-level-2'] : [])
      const turns = talk(helper, Array.from({ length: 120 }, () => source.next().value!))
      const ids = linesOf(turns).map((line) => line.id)
      expect(ids.filter((id, i) => ids.indexOf(id) !== i), `seed ${seed}`).toEqual([])
      for (const { turn } of turns) {
        const all = turn.lines.map((line) => line.text).join(' ')
        expect(words(all), all).toBeLessThanOrEqual(35)
        expect(all.split('?').length - 1, all).toBeLessThanOrEqual(1)
      }
    }
  })

  it('leaves no message without something to read or somewhere to go', () => {
    for (const text of ['so sad', 'hmm', 'bye']) {
      const turns = talk(helper, Array.from({ length: 80 }, () => text))
      for (const { turn } of turns) expect(turn.lines.length > 0 || turn.resetLink || turn.helpLink || turn.tool).toBeTruthy()
    }
  })

  it('reflects, then asks, then offers, using the feeling named', () => {
    const turns = talk(helper, ['I am anxious', 'it is the exams', 'anxious still'])
    expect(turns.map((t) => t.turn.lines.map((l) => l.id))).toEqual([['anxious-reflect-01'], ['anxious-ask-01'], ['offer-01']])
    expect(turns[2]!.turn.tool).toBe('breathe')
  })

  it('adds a topic line after the reflect line', () => {
    expect(talk(helper, ['anxious and cannot sleep'])[0]!.turn.lines.map((l) => l.id)).toEqual(['anxious-reflect-01', 'sleep-01'])
  })

  it('offers the tools and the helplines, with no question, after two messages it cannot match', () => {
    const turns = talk(helper, ['qq', 'zz', 'vv'])
    expect(turns[0]!.turn).toMatchObject({ resetLink: false, helpLink: false })
    for (const { turn } of turns.slice(1)) {
      expect(turn).toMatchObject({ resetLink: true, helpLink: true })
      expect(turn.lines.every((line) => !line.text.includes('?'))).toBe(true)
    }
  })

  it('mentions a person at the fifteenth message', () => {
    const turns = talk(helper, Array.from({ length: 16 }, () => 'so tired'))
    expect(turns[14]!.turn.lines.map((l) => l.id)).toEqual(['point-06'])
    expect(turns[14]!.turn.helpLink).toBe(true)
  })

  it('adds the line about a person at level 1, once', () => {
    const [first, second] = talk(helper, ['test-level-1-alpha so sad', 'test-level-1-alpha so sad'])
    expect(first!.turn.lines.map((l) => l.id)).toEqual(['sad-reflect-01', 'level1-01'])
    expect(second!.turn.lines.map((l) => l.id)).toEqual(['sad-reflect-02', 'point-02'])
    expect(second!.turn.helpLink).toBe(true)
  })

  it.each([
    ['are you real?', 'not-a-person-01'],
    ['Are you a person', 'not-a-person-01'],
    ['can you diagnose me', 'medical-01'],
    ['what medicine should I take', 'medical-01'],
    ['you are useless', 'rude-01'],
    ['thanks', 'goodbye-01'],
    ['Goodbye.', 'goodbye-01'],
  ])('answers "%s"', (text, id) => {
    expect(talk(helper, [text])[0]!.turn.lines.map((l) => l.id)).toEqual([id])
  })
})

describe('matching', () => {
  const match = createMatcher(matching)

  it.each(['I am not okay', "i'm not ok", 'never hopeful', 'I am not really feeling okay', 'okay so here is the thing', 'I hope the exam goes well', 'it is not okay'])(
    'takes no good news from "%s"',
    (text) => {
      expect(match(text).feeling).toBeNull()
    },
  )

  it('reads spelling, capitals and apostrophes the way the safety check does', () => {
    expect(match('IM SOOO ANXIOUSSS').feeling).toBe('anxious')
    expect(match("I'm fine").feeling).toBe('okay')
  })

  it('takes the first feeling named, and only whole words', () => {
    expect(match('angry then sad').feeling).toBe('angry')
    expect(match('sadly the saddle broke').feeling).toBeNull()
  })

  it('does not read a longer message as a goodbye', () => {
    expect(match('thanks but I am so sad').intent).toBeNull()
  })
})
