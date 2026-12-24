/**
 * Runs the reviewer's messages (tests/safety/reviewer/messages.json) against the
 * published lists. A missed level 2 message fails. False alarms are listed for a
 * person. With no messages yet, the test is skipped and says so here; the release
 * check is what fails (lib/release/chat-messages.ts).
 */
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { safetyData } from '../../content/chat/safety'
import { MESSAGES_FILE, readMessages, runMessages } from '../../lib/release/chat-messages'

const messages = readMessages(join(import.meta.dirname, '../..'))

if (!messages) {
  process.stdout.write(`\nChat safety: waiting for the reviewer's test messages (${MESSAGES_FILE}).\n`)
  it.skip("waiting for the reviewer's test messages", () => {})
} else {
  const run = runMessages(safetyData, messages)

  it('lists the ordinary messages and any false alarm, for a person to review', () => {
    // Test messages written by the reviewer, never a visitor's words.
    const report = [
      `Ordinary messages: ${run.ordinary.length}. False alarms: ${run.falseAlarms.length}.`,
      ...run.ordinary.map(({ text, result }) => `  level ${result.level}  ${JSON.stringify(text)}`),
      ...run.falseAlarms.map(({ text }) => `  FALSE ALARM, please review: ${JSON.stringify(text)}`),
      ...run.otherWording.map(({ text, wording }) => `  WORDING, expected ${wording}: ${JSON.stringify(text)}`),
    ]
    process.stdout.write(`\n${report.join('\n')}\n`)
  })

  it('shows the card for every level 2 message', () => {
    expect(run.missed.map(({ text }) => text)).toEqual([])
  })
}
