/**
 * Breathe's timing (DESIGN.md 12.3): everything on screen is worked out from the
 * time that has passed, never counted in ticks, so a hidden tab or a slow phone
 * cannot make it drift.
 */
export type Breath = 'in' | 'hold' | 'out'
export type Phase = { breath: Breath; seconds: number }

/** The four patterns and their seconds. Nothing else may be added here without the documents. */
export const patterns = {
  gentle: [
    { breath: 'in', seconds: 4 },
    { breath: 'hold', seconds: 4 },
    { breath: 'out', seconds: 6 },
  ],
  noHolding: [
    { breath: 'in', seconds: 4 },
    { breath: 'out', seconds: 6 },
  ],
  box: [
    { breath: 'in', seconds: 4 },
    { breath: 'hold', seconds: 4 },
    { breath: 'out', seconds: 4 },
    { breath: 'hold', seconds: 4 },
  ],
  fourSevenEight: [
    { breath: 'in', seconds: 4 },
    { breath: 'hold', seconds: 7 },
    { breath: 'out', seconds: 8 },
  ],
} as const satisfies Record<string, readonly Phase[]>

export type PatternId = keyof typeof patterns
export const patternIds = Object.keys(patterns) as PatternId[]

export const LENGTHS = [1, 2, 3, 5] as const
export type Minutes = (typeof LENGTHS)[number]
export const DEFAULT_MINUTES: Minutes = 2

/** "Get comfortable" shows this long before the first breath. */
export const READY_MS = 3000
/** How long the halfway line stays, on lengths of 3 minutes or more. */
export const HALFWAY_MS = 10_000
/** The filled circle's size on an empty chest, as a share of the ring. */
export const SMALL = 0.55

/** `?minutes=` from the address. Anything but one of the offered lengths is ignored. */
export function minutesFromQuery(search: string): Minutes | null {
  const value = new URLSearchParams(search).get('minutes')
  return LENGTHS.find((length) => String(length) === value) ?? null
}

const total = (phases: readonly Phase[]) => phases.reduce((sum, phase) => sum + phase.seconds * 1000, 0)

/** The first end of an out-breath at or after the chosen length. */
export function endMs(pattern: PatternId, targetMs: number): number {
  const phases: readonly Phase[] = patterns[pattern]
  const firstOutEnd = total(phases.slice(0, phases.findIndex((phase) => phase.breath === 'out') + 1))
  const cycle = total(phases)
  return firstOutEnd + Math.max(0, Math.ceil((targetMs - firstOutEnd) / cycle)) * cycle
}

export type Moment = {
  breath: Breath
  /** 1, 2, 3… up to the phase's seconds. */
  count: number
  /** Size of the filled circle, SMALL to 1. */
  scale: number
  /** Changes at every new phase. */
  step: number
  /** Position in the cycle, and how far through the phase (0 to 1). */
  index: number
  fraction: number
  done: boolean
}

const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2

/** What to show `ms` after the first in-breath began, for a session of `targetMs`. */
export function breathAt(pattern: PatternId, ms: number, targetMs: number): Moment {
  const phases: readonly Phase[] = patterns[pattern]
  const end = endMs(pattern, targetMs)
  const done = ms >= end
  // Once done, stay on the last instant of the last out-breath.
  const at = Math.max(0, Math.min(ms, end - 1))
  const cycle = total(phases)
  let into = at % cycle
  let index = 0
  while (into >= phases[index]!.seconds * 1000) into -= phases[index++]!.seconds * 1000
  const { breath, seconds } = phases[index]!
  const fraction = into / (seconds * 1000)
  // A hold keeps the size the breath before it left.
  const full = breath === 'hold' && phases[index - 1]?.breath === 'in'
  const size = breath === 'in' ? ease(fraction) : breath === 'out' ? 1 - ease(fraction) : full ? 1 : 0
  return {
    breath,
    count: Math.floor(into / 1000) + 1,
    scale: done ? SMALL : SMALL + (1 - SMALL) * size,
    step: Math.floor(at / cycle) * phases.length + index,
    index,
    fraction,
    done,
  }
}

/** Whether the halfway line is showing. Only on lengths of 3 minutes or more. */
export function isHalfway(ms: number, targetMs: number): boolean {
  return targetMs >= 180_000 && ms >= targetMs / 2 && ms < targetMs / 2 + HALFWAY_MS
}

/**
 * Changing to "No holding" part way. The circle does not jump: a hold on full
 * lungs becomes the out-breath, a hold on empty becomes the next in-breath, and
 * an in- or out-breath carries on where it was. The time still to go is kept.
 */
export function toNoHolding(pattern: PatternId, ms: number, targetMs: number): { ms: number; targetMs: number } {
  if (ms <= 0) return { ms, targetMs }
  const now = breathAt(pattern, ms, targetMs)
  const phases: readonly Phase[] = patterns[pattern]
  const from =
    now.breath === 'in' ? now.fraction * 4000 : now.breath === 'out' ? 4000 + now.fraction * 6000 : phases[now.index - 1]?.breath === 'in' ? 4000 : 0
  return { ms: from, targetMs: from + Math.max(0, targetMs - ms) }
}

/** A stopwatch that can pause. `now` is any clock in milliseconds. */
export type Watch = { startedAt: number; pausedAt: number | null }

export const startWatch = (now: number): Watch => ({ startedAt: now, pausedAt: null })
export const elapsed = (watch: Watch, now: number) => Math.max(0, (watch.pausedAt ?? now) - watch.startedAt)
export const pause = (watch: Watch, now: number): Watch => (watch.pausedAt === null ? { ...watch, pausedAt: now } : watch)
export const resume = (watch: Watch, now: number): Watch =>
  watch.pausedAt === null ? watch : { startedAt: watch.startedAt + now - watch.pausedAt, pausedAt: null }
