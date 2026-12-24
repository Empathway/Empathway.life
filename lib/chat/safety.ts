/**
 * The crisis check (DESIGN.md 4.5). Pure functions: no React, DOM, network,
 * storage or logging. A match is never recorded, counted or sent. The phrase
 * lists are the reviewer's, in content/chat/safety.json.
 */
import { collapseRepeats, rewriter, tokenise, type Rewrites, type Token } from './normalise.ts'

export type SafetyData = Rewrites & {
  language: string
  approvedBy: string | null
  approvedOn: string | null
  /** The card's sentence when "not" or "never" came before the match. The reviewer writes it. */
  softerSentence: string | null
  /** Possible risk, about the writer. */
  level2: string[]
  /** Possible risk, about someone else: the "worried about someone" wording. */
  level2AboutSomeoneElse: string[]
  /** Heavy distress. */
  level1: string[]
}

export type CardWording = 'standard' | 'softer' | 'someone-else'

export type SafetyResult = { level: 0 } | { level: 1 } | { level: 2; wording: CardWording }

const NEGATORS = new Set(['not', 'never'])
/** How many words before a match are searched for "not" or "never". */
const NEGATION_REACH = 3

const squash = (tokens: Token[]) => collapseRepeats(tokens.map((token) => token.word).join(''))

export type Phrases = { forms: Set<string>; longest: number }

function compile(phrases: string[], rewrite: (tokens: Token[]) => Token[]): Phrases {
  const forms = new Set<string>()
  for (const phrase of phrases) {
    const typed = tokenise(phrase)
    for (const form of [squash(typed), squash(rewrite(typed))]) if (form) forms.add(form)
  }
  return { forms, longest: Math.max(0, ...[...forms].map((form) => form.length)) }
}

/**
 * Where a phrase starts. A match is a run of whole words whose letters are the
 * phrase's letters, so spacing mistakes still match and nothing matches inside a
 * longer word.
 */
export function starts(tokens: Token[], { forms, longest }: Phrases): number[] {
  // Worked from the last word back, so that a start can reuse the answer for the
  // start after it. Without that, a long message of one repeated letter ("q q q ...")
  // was read again from every word: a million steps for 2,000 characters.
  const matches = new Array<boolean>(tokens.length).fill(false)
  for (let from = tokens.length - 1; from >= 0; from--) {
    let run = collapseRepeats(tokens[from]!.word)
    if (run.length > longest) continue
    if (forms.has(run)) {
      matches[from] = true
      continue
    }
    if (from + 1 === tokens.length) continue
    const next = tokens[from + 1]!.word
    run = collapseRepeats(run + next)
    // This word adds nothing to the next one (the same letter again), so every
    // run from here is letter for letter a run from the next word.
    if (run === collapseRepeats(next)) {
      matches[from] = matches[from + 1]!
      continue
    }
    for (let to = from + 1; to < tokens.length; to++) {
      if (to > from + 1) run = collapseRepeats(run + tokens[to]!.word)
      if (run.length > longest) break
      if (forms.has(run)) {
        matches[from] = true
        break
      }
    }
  }
  return matches.flatMap((match, index) => (match ? [index] : []))
}

function negated(tokens: Token[], start: number): boolean {
  for (let index = start - 1; index >= Math.max(0, start - NEGATION_REACH); index--) {
    if (tokens[index + 1]!.newSentence) return false
    if (NEGATORS.has(tokens[index]!.word)) return true
  }
  return false
}

/** Prepares the lists once, then checks one message at a time. */
export function createSafetyCheck(data: SafetyData): (message: string) => SafetyResult {
  const rewrite = rewriter(data)
  const self = compile(data.level2, rewrite)
  const other = compile(data.level2AboutSomeoneElse, rewrite)
  const heavy = compile(data.level1, rewrite)

  return (message) => {
    const typed = tokenise(message)
    // Both as typed and written out, so a shortening can never hide a match.
    const readings = [typed, rewrite(typed)]

    // Level 2 first. "not" or "never" never cancels it, it only softens the words.
    const about = readings.flatMap((tokens) => starts(tokens, self).map((start) => negated(tokens, start)))
    if (about.length > 0) return { level: 2, wording: about.every(Boolean) ? 'softer' : 'standard' }
    if (readings.some((tokens) => starts(tokens, other).length > 0)) return { level: 2, wording: 'someone-else' }
    if (readings.some((tokens) => starts(tokens, heavy).length > 0)) return { level: 1 }
    return { level: 0 }
  }
}

/*
 * One conversation. The caller keeps this in memory only, and starts a new one
 * only when the conversation is cleared or the page is closed.
 */
export type SafetyState = Readonly<{
  /** Show the card from the start: preview, while there are no approved lists. */
  alwaysShow: boolean
  /** Set once level 2 is reached, and never unset. */
  wording: CardWording | null
  /** The card has shrunk to one line. */
  compact: boolean
}>

/** A later match may make the wording stronger, never weaker. */
const STRENGTH: Record<CardWording, number> = { 'someone-else': 1, softer: 2, standard: 3 }

export const initialSafetyState = ({ alwaysShow = false } = {}): SafetyState => ({
  alwaysShow,
  wording: null,
  compact: false,
})

/** What the card should show now, or null for no card. */
export function crisisCard(state: SafetyState): { wording: CardWording; compact: boolean } | null {
  if (!state.wording && !state.alwaysShow) return null
  return { wording: state.wording ?? 'standard', compact: state.compact }
}

/**
 * Call with the result of each message the visitor sends. A level 2 message shows
 * the full card; the next other message shrinks it to one line
 * (PAGE-LAYOUTS.md 4). The card never goes away.
 */
export function nextSafetyState(state: SafetyState, result: SafetyResult): SafetyState {
  if (result.level === 2) {
    const stronger = !state.wording || STRENGTH[result.wording] > STRENGTH[state.wording]
    return { ...state, wording: stronger ? result.wording : state.wording, compact: false }
  }
  return crisisCard(state) ? { ...state, compact: true } : state
}

/** Everything that keeps these lists from being published. Empty means ready. */
export function safetyListProblems(data: unknown): string[] {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return ['is not a JSON object']
  const lists = data as Record<string, unknown>
  const problems: string[] = []
  const filled = (value: unknown) => typeof value === 'string' && value.trim() !== ''

  if (!filled(lists.approvedBy) || !filled(lists.approvedOn)) problems.push('is not approved (approvedBy, approvedOn)')
  if (lists.language !== 'en') problems.push('language must be "en"')
  if (!filled(lists.softerSentence)) problems.push('softerSentence is missing')

  for (const name of ['level2', 'level2AboutSomeoneElse', 'level1']) {
    const list = lists[name]
    if (!Array.isArray(list) || list.length === 0) problems.push(`${name} is empty`)
    else if (!list.every((phrase) => typeof phrase === 'string' && tokenise(phrase).length > 0)) {
      problems.push(`${name} has an entry with no letters or digits`)
    }
  }

  const oneWord = (value: unknown) => typeof value === 'string' && tokenise(value).length === 1
  const table = (name: string, valid: (key: string, value: unknown) => boolean) => {
    const entries = lists[name]
    if (typeof entries !== 'object' || entries === null || Array.isArray(entries)) problems.push(`${name} is missing`)
    else if (!Object.entries(entries).every(([key, value]) => valid(key, value))) {
      problems.push(`${name} has an entry that is not one word on the left, or has nothing on the right`)
    }
  }
  table('expansions', (key, value) => oneWord(key) && typeof value === 'string' && tokenise(value).length > 0)
  table('spellingVariants', (key, value) => oneWord(key) && Array.isArray(value) && value.every(oneWord))

  if (/test-level-|zz-fixture/i.test(JSON.stringify(data))) problems.push('still holds made-up test words')
  return problems
}
