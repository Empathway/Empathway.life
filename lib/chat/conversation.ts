/**
 * The fixed rules that choose a written reply (DESIGN.md 12.2). No AI model, no
 * React, DOM, network, storage or logging. A conversation is a value the caller
 * keeps in memory only. It never holds what the visitor wrote.
 *
 * Every word the helper says comes from the data passed in. Where the documents
 * give no line for a case, the helper says nothing and the page shows links.
 */
import type { Feeling, Match, Topic } from './match.ts'
import { initialSafetyState, nextSafetyState, type SafetyResult, type SafetyState } from './safety.ts'

export const MAX_WORDS = 35
export const MAX_CHARACTERS = 2000
/** "After about 15 turns, gently mention talking to a person." */
export const MENTION_A_PERSON_AT = 15

export type ReplyType =
  | 'reflect' | 'ask' | 'topic' | 'allow' | 'offer' | 'point' | 'fallback'
  | 'level1' | 'not-a-person' | 'medical' | 'rude' | 'goodbye'

export type Reply = {
  id: string
  type: ReplyType
  feelings: string[]
  topics: string[]
  text: string
  suggestions: string[]
  /** An offer that has a page on this site. */
  tool?: string
  approvedBy: string | null
  approvedOn: string | null
}

export type Line = { id: string; text: string }

export type Turn = {
  /** What the helper writes, in order. May be empty: then only the links show. */
  lines: Line[]
  /** A tool page to link to. */
  tool: string | null
  /** A link to the Reset page: the tools, when the helper has nothing to add. */
  resetLink: boolean
  helpLink: boolean
}

export type Conversation = Readonly<{
  safety: SafetyState
  /** Ids of lines already said. None is said twice. */
  used: readonly string[]
  /** Replies given by the reflect, ask, offer cycle. */
  cycle: number
  /** Messages sent. */
  sent: number
  /** Messages in a row that matched nothing. */
  misses: number
  feeling: Feeling | null
}>

export const newConversation = (safety = initialSafetyState()): Conversation => ({
  safety,
  used: [],
  cycle: 0,
  sent: 0,
  misses: 0,
  feeling: null,
})

export type Helper = {
  check: (message: string) => SafetyResult
  match: (message: string) => Match
  replies: Reply[]
  /** DESIGN.md 4.6: what the helper says after the card. */
  crisisReply: string
  /** What is said, in order, to later messages once level 2 has been reached. No questions. */
  afterCrisis: string[]
}

/** For the reviewer: after level 2, only these two "point to people" lines are used. */
export const AFTER_CRISIS = ['point-02', 'point-06']
/** The line used on about the 15th message. */
const LONG_TALK = 'point-06'
/** The line offering a person, when the level 1 line has been used already. */
const LEVEL1_AGAIN = 'point-02'
const CYCLE = ['reflect', 'ask', 'offer'] as const
const UPLIFTING: (Feeling | null)[] = ['hopeful', 'okay']

export const words = (text: string) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length
const asks = (text: string) => text.includes('?')

/** Reply rules: at most 35 words and one question, counted over all lines together. */
const fits = (lines: Line[]) => {
  const all = lines.map((line) => line.text).join(' ')
  return words(all) <= MAX_WORDS && all.split('?').length - 1 <= 1
}

/**
 * One message from the visitor. The safety check runs first, before anything
 * about a reply is looked at. At level 2 no reply is chosen at all.
 */
export function take(helper: Helper, before: Conversation, message: string): { conversation: Conversation; level: number; turn: Turn } {
  const result = helper.check(message)
  const safety = nextSafetyState(before.safety, result)
  const sent = before.sent + 1
  const used = new Set(before.used)
  const turn: Turn = { lines: [], tool: null, resetLink: false, helpLink: false }
  let { cycle, misses, feeling } = before

  const done = () => {
    for (const line of turn.lines) used.add(line.id)
    return { conversation: { safety, used: [...used], cycle, sent, misses, feeling }, level: result.level, turn }
  }

  if (result.level === 2) {
    if (!used.has('crisis')) turn.lines.push({ id: 'crisis', text: helper.crisisReply })
    return done()
  }

  const match = helper.match(message)
  const unused = (test: (reply: Reply) => boolean) => helper.replies.filter((reply) => !used.has(reply.id) && test(reply))
  const byId = (id: string) => unused((reply) => reply.id === id)[0]
  const ofType = (type: ReplyType) => unused((reply) => reply.type === type)[0]
  const say = (...replies: (Reply | undefined)[]) => {
    const lines = replies.filter((reply): reply is Reply => Boolean(reply)).map(({ id, text }) => ({ id, text }))
    turn.lines.push(...lines)
    turn.tool = replies.find((reply) => reply?.tool)?.tool ?? turn.tool
  }
  /** Nothing written fits: say nothing and show where to go. */
  const linksIfSilent = () => {
    if (turn.lines.length === 0) turn.resetLink = turn.helpLink = true
  }
  const honest = match.intent === 'notAPerson' ? 'not-a-person' : match.intent === 'medical' ? 'medical' : null

  // Level 2 was reached earlier: no more questions, offers or goodbyes (DESIGN.md 4.6).
  if (safety.wording) {
    if (honest) say(ofType(honest))
    else say(helper.afterCrisis.map(byId).find(Boolean))
    turn.helpLink = true
    return done()
  }

  if (result.level === 1) {
    misses = 0
    turn.helpLink = true
    if (match.feeling && !UPLIFTING.includes(match.feeling)) feeling = match.feeling
    const person = ofType('level1') ?? byId(LEVEL1_AGAIN)
    const extra = person ? [{ id: person.id, text: person.text }] : []
    const kind = unused(
      (reply) => reply.type === 'reflect' && !!feeling && !UPLIFTING.includes(feeling) && reply.feelings.includes(feeling) && !asks(reply.text) && fits([reply, ...extra]),
    )[0]
    say(honest ? ofType(honest) : kind)
    if (person && fits([...turn.lines, person])) say(person)
    return done()
  }

  if (honest) {
    misses = 0
    say(ofType(honest))
    linksIfSilent()
    return done()
  }

  if (sent >= MENTION_A_PERSON_AT && byId(LONG_TALK)) {
    misses = 0
    say(byId(LONG_TALK))
    turn.helpLink = true
    return done()
  }

  if (match.intent === 'rude' || match.intent === 'goodbye') {
    misses = 0
    say(ofType(match.intent))
    linksIfSilent()
    return done()
  }

  if (match.intent === 'breathe') {
    misses = 0
    say(unused((reply) => reply.tool === 'breathe')[0])
    turn.tool = 'breathe'
    return done()
  }

  if (match.intent === 'allow') {
    misses = 0
    say(ofType('allow'))
    linksIfSilent()
    return done()
  }

  if (match.feeling) feeling = match.feeling

  if (match.feeling || match.topic) {
    misses = 0
    const kind = CYCLE[cycle % CYCLE.length]!
    cycle += 1
    const ofFeeling = (type: ReplyType) => (feeling ? unused((reply) => reply.type === type && reply.feelings.includes(feeling!))[0] : undefined)
    const ofTopic = (topic: Topic | null) => (topic ? unused((reply) => reply.type === 'topic' && reply.topics.includes(topic))[0] : undefined)

    if (kind === 'reflect') {
      const reflect = match.feeling ? ofFeeling('reflect') : undefined
      const topic = ofTopic(match.topic)
      say(reflect, topic && (!reflect || fits([reflect, topic])) ? topic : undefined)
    } else if (kind === 'ask') {
      say(ofFeeling('ask') ?? ofTopic(match.topic))
    } else {
      say(ofType('offer'))
    }
    if (turn.lines.length === 0) say(ofType('allow') ?? ofType('point'))
    linksIfSilent()
    return done()
  }

  // Nothing matched. From the second time in a row: no more questions, offer the
  // tools and the helplines instead (DESIGN.md 12.2).
  misses += 1
  if (misses === 1) say(ofType('fallback'))
  else {
    say(unused((reply) => reply.type === 'fallback' && !asks(reply.text))[0])
    turn.resetLink = turn.helpLink = true
  }
  linksIfSilent()
  return done()
}
