/**
 * The home story's numbers and arithmetic (DESIGN.md 12.1). Pure, so that it can
 * be tested without a browser. Scrolling is never changed: these only say where
 * the camera is for the place the visitor has scrolled to.
 */

export const PERSPECTIVE = 1100
export const TRAVEL = 3400
export const DEPTHS = [0, -1700, -3400] as const
/** Camera origin, as a part of the stage (perspective-origin 50% 46%). */
export const ORIGIN_Y = 0.46

/**
 * Passing the camera: fading starts 120 px past it and takes 200 px. DESIGN.md
 * 12.1 says 260 and 320, which left a huge, faded, cropped sheet on screen.
 */
const PASS_FROM = 120
const PASS_OVER = 200
/** A leaving sheet grows no further than this (about 1.16 times), and lifts as it goes. */
const NEAR_CAP = 130
export const LIFT = 120
/** How much of its true distance a sheet ahead is drawn at: it arrives at 0.8 times its size, not 0.44. */
const FAR_DRAWN = 0.2
/** In the distance: fading starts 1,500 px ahead and takes 1,100 px. */
const FAR_FROM = 1500
const FAR_OVER = 1100
/** A sheet arrives only once the one in front has gone, so words never lie over words. */
const ARRIVE_OVER = 200

/**
 * [part of the scroll, camera]. The camera drifts slowly where a sheet is being
 * read and travels between, so that the sheets change at 30% and 75%.
 */
const PATH: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.25, 60],
  [0.4, 1640],
  [0.5, 1700],
  [0.7, 1760],
  [0.85, 3340],
  [1, TRAVEL],
]

/** Where each sheet is at its own size: the place to scroll to for it. */
export const REST = [0, 0.5, 1] as const

export const clamp = (value: number) => Math.min(1, Math.max(0, value))

export function camera(progress: number): number {
  const p = clamp(progress)
  for (let i = 1; i < PATH.length; i++) {
    const [to, far] = PATH[i]!
    const [from, near] = PATH[i - 1]!
    if (p <= to) return near + ((p - from) / (to - from)) * (far - near)
  }
  return TRAVEL
}

const ease = (value: number) => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

/**
 * The dotted hand (DESIGN.md 12.1): it reaches down between 36% and 48% of the
 * scroll, and lifts the polaroid away between 52% and 67%. Each is 0 to 1.
 */
export const handAt = (progress: number) => ({
  shown: ease((progress - 0.3) / 0.06),
  down: ease((progress - 0.36) / 0.12),
  up: ease((progress - 0.52) / 0.15),
})

/** Which sheet the dots show. */
export const chapterAt = (progress: number) => (progress < 0.3 ? 0 : progress < 0.75 ? 1 : 2)

export type SheetState = {
  /** Distance past the camera's starting plane. Above 0 it has come forward. */
  rel: number
  /** The translateZ it is drawn at: never near enough to loom, never far enough to be tiny. */
  depth: number
  /** 0 until it starts to leave, 1 when it has gone. */
  leaving: number
  opacity: number
  /** Sharp enough and near enough to read and use. */
  reading: boolean
}

export function sheetState(index: number, cam: number): SheetState {
  const rel = DEPTHS[index]! + cam
  const leaving = clamp((rel - PASS_FROM) / PASS_OVER)
  const passing = 1 - leaving
  const depth = rel < 0 ? rel * FAR_DRAWN : Math.min(rel, NEAR_CAP)
  const distant = 1 - clamp((-rel - FAR_FROM) / FAR_OVER)
  const arrived = index === 0 ? 1 : clamp((DEPTHS[index - 1]! + cam - (PASS_FROM + PASS_OVER)) / ARRIVE_OVER)
  const opacity = Math.min(passing, distant, arrived)
  return { rel, depth, leaving, opacity, reading: opacity === 1 && Math.abs(rel) <= 80 }
}
