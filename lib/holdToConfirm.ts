/**
 * The timing of "hold to confirm" (DESIGN.md 10.3), with no DOM: hold for 1.2 s,
 * letting go early cancels, and it confirms once per hold.
 */
export const HOLD_MS = 1200
export const DRAIN_MS = 200

export type HoldState = 'idle' | 'holding' | 'done'

export function createHold(options: { duration?: number; onConfirm: () => void; onChange?: (state: HoldState) => void }) {
  const { duration = HOLD_MS, onConfirm, onChange } = options
  let state: HoldState = 'idle'
  let timer: ReturnType<typeof setTimeout> | undefined

  const set = (next: HoldState) => {
    if (next === state) return
    state = next
    onChange?.(next)
  }

  return {
    get state() {
      return state
    },
    start() {
      // A second start while holding (key repeat, a second finger) must not restart the clock.
      if (state !== 'idle') return
      set('holding')
      timer = setTimeout(() => {
        set('done')
        onConfirm()
      }, duration)
    },
    /** Let go, or anything that takes the hold away. After "done" it only resets. */
    release() {
      clearTimeout(timer)
      set('idle')
    },
  }
}
