/** The quiet timer (DESIGN.md 12.3). Worked out from the clock, never counted in ticks. */
export const QUICK = [5, 10, 15, 25] as const
export const MIN_MINUTES = 1
export const MAX_MINUTES = 60
export const DEFAULT_MINUTES = 5
export const ADD_MINUTES = 5

export type Countdown = {
  /** The whole length, for the ring. */
  total: number
  /** When it ends on the clock, while running. */
  endsAt: number
  /** What was left when paused; null while running. */
  pausedLeft: number | null
}

export const start = (minutes: number, now: number): Countdown => ({ total: minutes * 60_000, endsAt: now + minutes * 60_000, pausedLeft: null })

export const left = (timer: Countdown, now: number) => Math.max(0, timer.pausedLeft ?? timer.endsAt - now)

export const pause = (timer: Countdown, now: number): Countdown => (timer.pausedLeft === null ? { ...timer, pausedLeft: left(timer, now) } : timer)

export const resume = (timer: Countdown, now: number): Countdown =>
  timer.pausedLeft === null ? timer : { ...timer, endsAt: now + timer.pausedLeft, pausedLeft: null }

export function add(timer: Countdown, now: number): Countdown {
  const more = ADD_MINUTES * 60_000
  return {
    total: timer.total + more,
    endsAt: (timer.pausedLeft === null ? Math.max(timer.endsAt, now) : timer.endsAt) + more,
    pausedLeft: timer.pausedLeft === null ? null : timer.pausedLeft + more,
  }
}

/** "8:20". A second that has started still shows, so 0:00 means it is over. */
export function clockFace(ms: number): string {
  const seconds = Math.ceil(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
