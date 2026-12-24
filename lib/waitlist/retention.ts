/**
 * How long an entry is kept (DESIGN.md 16): until sessions open plus 3 months, or
 * 12 months, whichever is first. db/001_waitlist.sql does the same in Postgres.
 */
export const KEEP_MONTHS = 12
export const AFTER_OPENING_MONTHS = 3

/** Adds calendar months, ending on the last day of a shorter month, as Postgres does. */
function addMonths(date: Date, months: number): string {
  const day = date.getUTCDate()
  const moved = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1))
  const last = new Date(Date.UTC(moved.getUTCFullYear(), moved.getUTCMonth() + 1, 0)).getUTCDate()
  moved.setUTCDate(Math.min(day, last))
  return moved.toISOString().slice(0, 10)
}

/** `sessionsOpened` is a date, YYYY-MM-DD, once sessions have opened. */
export function deleteAfter(consentedAt: Date, sessionsOpened?: string): string {
  const year = addMonths(consentedAt, KEEP_MONTHS)
  if (!sessionsOpened) return year
  const opened = addMonths(new Date(`${sessionsOpened}T00:00:00Z`), AFTER_OPENING_MONTHS)
  return opened < year ? opened : year
}
