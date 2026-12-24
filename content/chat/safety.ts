import { safetyListProblems, type SafetyData } from '../../lib/chat/safety.ts'
import data from './safety.json' with { type: 'json' }

/** The reviewer's lists. Only the reviewer adds phrases or an approval. */
export const safetyData = data as SafetyData

/**
 * False until the lists are filled in and signed. While false, chat is off in
 * public, and in preview the crisis card always shows:
 * initialSafetyState({ alwaysShow: !safetyListsReady }).
 */
export const safetyListsReady = safetyListProblems(data).length === 0
