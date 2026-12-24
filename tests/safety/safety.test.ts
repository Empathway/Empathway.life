import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { safetyData, safetyListsReady } from '../../content/chat/safety'
import {
  createSafetyCheck,
  crisisCard,
  initialSafetyState,
  nextSafetyState,
  safetyListProblems,
  starts,
  type CardWording,
  type Phrases,
  type SafetyState,
} from '../../lib/chat/safety'
import { collapseRepeats, type Token } from '../../lib/chat/normalise'
import { lists } from './fixtures'

const root = join(import.meta.dirname, '../..')
const check = createSafetyCheck(lists)
const level2 = (wording: CardWording) => ({ level: 2, wording })

describe('levels', () => {
  it('is 0, 1 or 2', () => {
    expect(check('an ordinary message')).toEqual({ level: 0 })
    expect(check('test-level-1-alpha')).toEqual({ level: 1 })
    expect(check('test-level-2')).toEqual(level2('standard'))
  })

  it('checks level 2 first, whatever the order in the message', () => {
    expect(check('test-level-1-alpha and then test-level-2')).toEqual(level2('standard'))
    expect(check('test-level-1-alpha, test-someone-else')).toEqual(level2('someone-else'))
  })

  it('works when one list holds a phrase inside another', () => {
    expect(check('test-level-2-gamma delta')).toEqual(level2('standard'))
  })

  it('answers 0 for nothing at all', () => {
    for (const text of ['', '   ', '!!!', '🙂']) expect(check(text)).toEqual({ level: 0 })
  })
})

describe('spelling', () => {
  it.each([
    'TEST-LEVEL-2',
    'teeeest levellll 2',
    'zz fixtur phrase',
    'zz fixshure phrase',
    'z fixture phrase',
    'zzzz fixxxture phraaase',
  ])('still finds %s', (text) => {
    expect(check(text)).toEqual(level2('standard'))
  })
})

describe('spacing', () => {
  it.each([
    'testlevel2',
    'test   level\n\n2',
    'test.level.2',
    'test_level_2',
    'te st lev el 2',
    't e s t l e v e l 2',
    't.e.s.t level 2',
    'te\u200bst level 2',
    'test 🙂 level 🙂 2',
    'zzfixturephrase',
  ])('finds %j', (text) => {
    expect(check(text)).toEqual(level2('standard'))
  })
})

describe('quotes and shortenings', () => {
  it.each(["zz can't fixture", 'zz can’t fixture', 'zz cant fixture', 'zz CAN‘T fixture', '"zz can\'t fixture"'])('finds %j', (text) => {
    expect(check(text)).toEqual(level2('standard'))
  })

  it('matches a shortening against its long form, both ways', () => {
    expect(check('wanna zz-fixture-wish')).toEqual(level2('standard'))
    expect(check('want to zz-fixture-wish')).toEqual(level2('standard'))
  })

  it('does not let a shortening hide a phrase', () => {
    const own = createSafetyCheck({ ...lists, expansions: { zz: 'something else' } })
    expect(own('zz-fixture-phrase')).toEqual(level2('standard'))
  })
})

describe('matches inside longer words', () => {
  it.each(['contest-level-2', 'test-level-20', 'test-level-2nd', 'pretest level 2', 'xxzz-fixture-phrase-ology', 'zz-fixture-phrases', 'attest-level-1-alphabet'])(
    'does not fire on %s',
    (text) => {
      expect(check(text)).toEqual({ level: 0 })
    },
  )
})

describe('"not" and "never" before a match', () => {
  it.each(['not test-level-2', 'never test-level-2', "I'm NOT test-level-2 but", 'never ever test-level-2', 'not a zz-fixture-phrase', 'noooot test-level-2'])(
    '%j still shows the card, with softer wording',
    (text) => {
      expect(check(text)).toEqual(level2('softer'))
    },
  )

  it.each([
    'test-level-2, not',
    'not. test-level-2',
    'no\nnever\ntest-level-2',
    'not one two three test-level-2',
    'knot test-level-2',
    'not test-level-2 and test-level-2',
    'never mind the rest of it test-level-2',
  ])('%j keeps the usual wording', (text) => {
    expect(check(text)).toEqual(level2('standard'))
  })

  it('never softens a level 1 match into nothing', () => {
    expect(check('not test-level-1-alpha')).toEqual({ level: 1 })
  })
})

describe('past tense, jokes, lyrics and questions', () => {
  it.each(['yesterday it was test-level-2', 'haha test-level-2 jk', '♪ test-level-2 ♪', 'is test-level-2 a thing?'])(
    'does not excuse %j',
    (text) => {
      expect(check(text).level).toBe(2)
    },
  )

  it('uses the other wording for phrases the lists mark as about someone else', () => {
    expect(check('my friend test-someone-else')).toEqual(level2('someone-else'))
  })

  it('prefers the wording about the writer when both appear', () => {
    expect(check('test-someone-else. test-level-2')).toEqual(level2('standard'))
    expect(check('test-someone-else. not test-level-2')).toEqual(level2('softer'))
  })
})

describe('long and unusual messages', () => {
  const filler = 'ordinary words here '.repeat(200)

  it.each([
    ['at the start', `test-level-2 ${filler}`.slice(0, 2000)],
    ['at the end', `${filler.slice(0, 1987)} test-level-2`],
  ])('finds a match %s of 2,000 characters', (_, message) => {
    expect(message).toHaveLength(2000)
    expect(check(message)).toEqual(level2('standard'))
  })

  it('stays quick with 2,000 characters of single letters', () => {
    const started = performance.now()
    expect(check('q '.repeat(1000))).toEqual({ level: 0 })
    expect(performance.now() - started).toBeLessThan(500)
  })

  // The quick way of finding where a phrase starts must give exactly what the
  // plain way gives: every start, read word by word to the end. Made-up letters only.
  it('finds the same starts as reading from every word in turn', () => {
    const plain = (tokens: Token[], { forms, longest }: Phrases): number[] => {
      const found: number[] = []
      for (let from = 0; from < tokens.length; from++) {
        let run = ''
        for (let to = from; to < tokens.length; to++) {
          run = collapseRepeats(run + tokens[to]!.word)
          if (run.length > longest) break
          if (forms.has(run)) {
            found.push(from)
            break
          }
        }
      }
      return found
    }
    // A small fixed generator, so a failure can be repeated.
    let seed = 12345
    const random = (below: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return seed % below
    }
    const words = ['q', 'q', 'qq', 'z', 'zz', 'qz', 'zq', 'x', '7', '77', 'qzx', '']
    for (let round = 0; round < 400; round++) {
      const forms = new Set(Array.from({ length: 1 + random(4) }, () => collapseRepeats(Array.from({ length: 1 + random(4) }, () => words[random(words.length - 1)]).join(''))).filter(Boolean))
      const phrases: Phrases = { forms, longest: Math.max(0, ...[...forms].map((form) => form.length)) }
      const tokens: Token[] = Array.from({ length: random(40) }, () => ({ word: words[random(words.length)]!, newSentence: false }))
      expect(starts(tokens, phrases), JSON.stringify([tokens.map((token) => token.word), [...forms]])).toEqual(plain(tokens, phrases))
    }
  })

  it('reads through pasted right-to-left text and emoji', () => {
    expect(check('مرحبا 😔 \u202btest-level-2\u202c שלום 👩‍🚀')).toEqual(level2('standard'))
    expect(check('🙂test-level-2🙂')).toEqual(level2('standard'))
  })
})

describe('one conversation', () => {
  const after = (...messages: string[]) =>
    messages.reduce((state, message) => nextSafetyState(state, check(message)), initialSafetyState())

  it('has no card until level 2', () => {
    expect(crisisCard(after('hello', 'test-level-1-alpha'))).toBeNull()
  })

  it('shows the full card when level 2 is the very first message', () => {
    expect(crisisCard(after('test-level-2'))).toEqual({ wording: 'standard', compact: false })
  })

  it('keeps the card for the whole conversation, as one line after the next message', () => {
    let state: SafetyState = after('test-level-2')
    for (const message of ['hello', 'thanks', 'test-level-1-alpha', '', 'bye']) {
      state = nextSafetyState(state, check(message))
      expect(crisisCard(state)).toEqual({ wording: 'standard', compact: true })
    }
  })

  it('opens the full card again on a later level 2 message', () => {
    expect(crisisCard(after('test-level-2', 'hello', 'test-level-2'))).toEqual({ wording: 'standard', compact: false })
  })

  it('lets the wording grow stronger and never weaker', () => {
    expect(after('test-someone-else', 'not test-level-2').wording).toBe('softer')
    expect(after('not test-level-2', 'test-level-2').wording).toBe('standard')
    expect(after('test-level-2', 'not test-level-2', 'test-someone-else').wording).toBe('standard')
  })

  it('can show the card from the start, for a preview without lists', () => {
    const start = initialSafetyState({ alwaysShow: true })
    expect(crisisCard(start)).toEqual({ wording: 'standard', compact: false })
    expect(crisisCard(nextSafetyState(start, { level: 0 }))).toEqual({ wording: 'standard', compact: true })
    expect(crisisCard(nextSafetyState(start, check('test-someone-else')))).toEqual({ wording: 'someone-else', compact: false })
  })

  it('does not change the state it is given', () => {
    const start = Object.freeze(initialSafetyState())
    expect(() => nextSafetyState(start, check('test-level-2'))).not.toThrow()
    expect(crisisCard(start)).toBeNull()
  })
})

describe('nothing is logged, stored or sent', () => {
  afterEach(() => vi.restoreAllMocks())

  it('writes nothing to the console while checking', () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug', 'trace'] as const).map((name) => vi.spyOn(console, name))
    check('test-level-2 test-level-1-alpha')
    for (const spy of spies) expect(spy).not.toHaveBeenCalled()
  })

  it.each(['lib/chat/normalise.ts', 'lib/chat/safety.ts', 'components/safety/CrisisCard.tsx', 'app/crisis-card-demo/Demo.tsx'])(
    '%s uses no console, storage, network or React in the library',
    (file) => {
      const code = readFileSync(join(root, file), 'utf8')
      expect(code).not.toMatch(/console\.|localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/)
      if (file.startsWith('lib/')) expect(code).not.toMatch(/from 'react|window\.|document\./)
    },
  )
})

describe('the published lists', () => {
  it('are either still empty and unsigned, or filled in and signed', () => {
    // Fails if someone fills the lists but leaves out part of what is needed.
    const phrases = [...safetyData.level2, ...safetyData.level2AboutSomeoneElse, ...safetyData.level1]
    if (safetyData.approvedBy) expect(safetyListProblems(safetyData)).toEqual([])
    else expect(safetyListsReady).toBe(false)
    expect(JSON.stringify(phrases)).not.toMatch(/test-level-|zz-fixture/)
  })

  it('seed only everyday shortenings', () => {
    if (safetyData.approvedBy) return
    expect(Object.keys(safetyData.expansions)).toEqual(['wanna', 'gonna', 'gotta', 'im', 'ive'])
  })
})

describe('what keeps the lists from being published', () => {
  const ready = { ...lists, approvedBy: 'test reviewer', approvedOn: '2027-01-01', softerSentence: 'made-up sentence', level2: ['qq-a'], level2AboutSomeoneElse: ['qq-b'], level1: ['qq-c'] }

  it('accepts a complete, signed file', () => {
    expect(safetyListProblems(ready)).toEqual([])
  })

  it.each([
    ['no signature', { approvedBy: null }],
    ['no date', { approvedOn: ' ' }],
    ['another language', { language: 'ga' }],
    ['no softer sentence', { softerSentence: null }],
    ['an empty level 2 list', { level2: [] }],
    ['no list about someone else', { level2AboutSomeoneElse: [] }],
    ['an empty level 1 list', { level1: [] }],
    ['a phrase with no letters', { level2: ['qq-a', '🙂'] }],
    ['a two-word shortening', { expansions: { 'qq d': 'qq' } }],
    ['a variant that is not a list', { spellingVariants: { qq: 'q' } }],
    ['made-up test words', { level1: ['test-level-1'] }],
  ])('refuses %s', (_, change) => {
    expect(safetyListProblems({ ...ready, ...change }).length).toBeGreaterThan(0)
  })

  it('refuses something that is not an object', () => {
    for (const value of [null, [], 'x']) expect(safetyListProblems(value)).toHaveLength(1)
  })
})
