/** Small pieces of Write (DESIGN.md 12.3) that need no page. */

/**
 * Puts a starter's words in at the cursor. It never replaces what is there: with
 * words selected, it goes after them. The "…" is left off, ready to carry on.
 */
export function addStarter(text: string, starter: string, at: number): { text: string; cursor: number } {
  const before = text.slice(0, at)
  const words = `${before && !/\s$/.test(before) ? ' ' : ''}${starter.replace(/…$/, '')} `
  return { text: before + words + text.slice(at), cursor: at + words.length }
}

export type Kept = {
  /** The words as last kept on this device, or null. */
  text: string | null
  /** What happened last, until the words change. */
  news: 'returning' | 'kept' | 'deleted' | 'failed' | null
}

/** Which line shows under the box. It must never say something is saved when it is not. */
export function statusFor(text: string, kept: Kept): 'notSaved' | 'kept' | 'deleted' | 'returning' | 'failed' {
  if (kept.news) return kept.news
  return kept.text !== null && (text === kept.text || text === '') ? 'kept' : 'notSaved'
}

/** Whether leaving now would lose words. */
export const unsaved = (text: string, kept: Kept) => text.trim() !== '' && text !== kept.text
