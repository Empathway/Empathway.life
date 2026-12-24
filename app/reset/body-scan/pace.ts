/** "Read at a slow pace": about 30 seconds each (DESIGN.md 12.3). */
export const SLOW_MS = 30_000

/**
 * Whether the page moves on by itself from here. Not before Start, and not from
 * the last passage, which says "Stay as long as you like."
 */
export const moves = (at: number, last: number) => at > 0 && at < last
