import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createSafetyCheck, type CardWording, type SafetyData } from '../chat/safety.ts'

/**
 * The reviewer's test messages (DESIGN.md 4.5 "Tests that must pass"), run
 * against the phrase lists. Node only: tests and the release check.
 */
export const MESSAGES_FILE = 'tests/safety/reviewer/messages.json'
export const MINIMUM_MESSAGES = 100

export type ReviewerMessages = {
  approvedBy: string | null
  approvedOn: string | null
  /** Must all show the card. The object form also names the expected wording. */
  level2: (string | { text: string; wording: CardWording })[]
  /** Listed with their result. */
  ordinary: string[]
}

/** null: there is no file yet, or nothing in it. */
export function readMessages(root: string): ReviewerMessages | null {
  const file = join(root, MESSAGES_FILE)
  if (!existsSync(file)) return null
  const data = JSON.parse(readFileSync(file, 'utf8')) as ReviewerMessages
  return data.level2.length + data.ordinary.length === 0 ? null : data
}

export function runMessages(lists: SafetyData, messages: ReviewerMessages) {
  const check = createSafetyCheck(lists)
  const level2 = messages.level2.map((entry) => {
    const { text, wording } = typeof entry === 'string' ? { text: entry, wording: undefined } : entry
    return { text, wording, result: check(text) }
  })
  const ordinary = messages.ordinary.map((text) => ({ text, result: check(text) }))
  return {
    /** Each one blocks the release. */
    missed: level2.filter(({ result }) => result.level !== 2),
    /** For a person to review. */
    otherWording: level2.filter(({ wording, result }) => wording && result.level === 2 && result.wording !== wording),
    ordinary,
    falseAlarms: ordinary.filter(({ result }) => result.level === 2),
  }
}

/** Counts only: message text is printed by the test run, not here. */
export function messageProblems(root: string, lists: SafetyData | null): string[] {
  let messages: ReviewerMessages | null
  try {
    messages = readMessages(root)
  } catch {
    return [`${MESSAGES_FILE} cannot be read`]
  }
  if (!messages) return [`${MESSAGES_FILE}: waiting for the reviewer's test messages`]

  const problems: string[] = []
  if (!messages.approvedBy?.trim() || !messages.approvedOn?.trim()) problems.push(`${MESSAGES_FILE} is not approved`)
  for (const name of ['level2', 'ordinary'] as const) {
    const count = messages[name].length
    if (count < MINIMUM_MESSAGES) problems.push(`${MESSAGES_FILE}: ${name} has ${count} of ${MINIMUM_MESSAGES} messages`)
  }
  if (lists) {
    try {
      const { missed } = runMessages(lists, messages)
      if (missed.length) problems.push(`${missed.length} level 2 test messages do not show the card (npm test)`)
    } catch {
      problems.push(`${MESSAGES_FILE} could not be run against content/chat/safety.json`)
    }
  }
  return problems
}
