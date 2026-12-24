/** The written replies and word lists, put together with the safety check. */
import feelings from '../../content/chat/feelings.json' with { type: 'json' }
import shared from '../../content/chat/shared.json' with { type: 'json' }
import topics from '../../content/chat/topics.json' with { type: 'json' }
import matching from '../../content/chat-matching.json' with { type: 'json' }
import { shared as copy } from '../../content/copy.ts'
import { AFTER_CRISIS, type Helper, type Reply } from './conversation.ts'
import { createMatcher } from './match.ts'
import { createSafetyCheck, type SafetyData } from './safety.ts'

export const replies = [...feelings.replies, ...topics.replies, ...shared.replies] as Reply[]

export const createHelper = (lists: SafetyData): Helper => ({
  check: createSafetyCheck(lists),
  match: createMatcher(matching),
  replies,
  crisisReply: copy.crisis.reply,
  afterCrisis: AFTER_CRISIS,
})
