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

/** Passing the camera: fading starts 260 px past it and takes 320 px. */
const PASS_FROM = 260
const PASS_OVER = 320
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
  [0.2, 60],
  [0.4, 1640],
  [0.5, 1700],
  [0.65, 1760],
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

/** Which sheet the dots show. */
export const chapterAt = (progress: number) => (progress < 0.3 ? 0 : progress < 0.75 ? 1 : 2)

export type SheetState = {
  /** Distance past the camera's starting plane. Above 0 it has come forward. */
  rel: number
  opacity: number
  /** Sharp enough and near enough to read and use. */
  reading: boolean
}

export function sheetState(index: number, cam: number): SheetState {
  const rel = DEPTHS[index]! + cam
  const passing = 1 - clamp((rel - PASS_FROM) / PASS_OVER)
  const distant = 1 - clamp((-rel - FAR_FROM) / FAR_OVER)
  const arrived = index === 0 ? 1 : clamp((DEPTHS[index - 1]! + cam - (PASS_FROM + PASS_OVER)) / ARRIVE_OVER)
  const opacity = Math.min(passing, distant, arrived)
  return { rel, opacity, reading: opacity === 1 && Math.abs(rel) <= 80 }
}
