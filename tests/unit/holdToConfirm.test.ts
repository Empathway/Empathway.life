import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createHold, HOLD_MS } from '../../lib/holdToConfirm'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const setup = () => {
  const onConfirm = vi.fn()
  const states: string[] = []
  return { onConfirm, states, hold: createHold({ onConfirm, onChange: (state) => states.push(state) }) }
}

describe('hold to confirm', () => {
  it('confirms after 1.2 seconds, not before', () => {
    const { hold, onConfirm } = setup()
    expect(HOLD_MS).toBe(1200)
    hold.start()
    vi.advanceTimersByTime(1199)
    expect(onConfirm).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(hold.state).toBe('done')
  })

  it('does nothing when let go early, and starts again from zero', () => {
    const { hold, onConfirm, states } = setup()
    hold.start()
    vi.advanceTimersByTime(1100)
    hold.release()
    hold.start()
    vi.advanceTimersByTime(1100)
    expect(onConfirm).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(states).toEqual(['holding', 'idle', 'holding', 'done'])
  })

  it('confirms once per hold, however often start is called', () => {
    const { hold, onConfirm } = setup()
    hold.start()
    vi.advanceTimersByTime(600)
    hold.start() // key repeat does not restart the clock
    vi.advanceTimersByTime(600)
    hold.start()
    vi.advanceTimersByTime(5000)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    hold.release()
    hold.start()
    vi.advanceTimersByTime(1200)
    expect(onConfirm).toHaveBeenCalledTimes(2)
  })
})
