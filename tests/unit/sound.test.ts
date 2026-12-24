import { describe, expect, it, vi } from 'vitest'
import { createPlayer, FADE_S } from '../../lib/sound'
import words from '../../content/reset/sound.json'

function setup() {
  const sources: { loop: boolean; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = []
  const ramps: [number, number][] = []
  const context = {
    currentTime: 10,
    destination: {},
    decodeAudioData: async () => ({}),
    createBufferSource: () => {
      const source = { loop: false, buffer: null, start: vi.fn(), stop: vi.fn(), connect: (next: unknown) => next }
      sources.push(source)
      return source
    },
    createGain: () => ({
      connect: (next: unknown) => next,
      gain: { value: 0, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime: (to: number, at: number) => ramps.push([to, at]) },
    }),
  }
  const load = vi.fn(async () => new ArrayBuffer(0))
  const make = vi.fn(() => context as unknown as AudioContext)
  return { player: createPlayer({ context: make, load }), load, make, sources, ramps }
}

describe('sound', () => {
  it('has no recordings yet, so nothing is offered', () => {
    expect(words.sounds.map((sound) => sound.label)).toEqual(['Rain', 'Sea', 'Soft noise'])
    expect(words.sounds.every((sound) => sound.file === null)).toBe(true)
    expect(words.chime).toBeNull()
  })

  it('loads nothing until chosen', () => {
    const { load, make } = setup()
    expect(load).not.toHaveBeenCalled()
    expect(make).not.toHaveBeenCalled()
  })

  it('loops and fades in and out over 1 second', async () => {
    const { player, load, sources, ramps } = setup()
    await player.play('/audio/x')
    expect(load).toHaveBeenCalledExactlyOnceWith('/audio/x')
    expect(sources[0]!.loop).toBe(true)
    expect(ramps).toEqual([[0.6, 10 + FADE_S]])
    player.stop()
    expect(ramps.at(-1)).toEqual([0, 10 + FADE_S])
    expect(sources[0]!.stop).toHaveBeenCalledWith(10 + FADE_S)
  })

  it('does not start if turned off while still loading', async () => {
    const { player, sources } = setup()
    const playing = player.play('/audio/x')
    player.stop()
    await playing
    expect(sources).toHaveLength(0)
  })

  it('chimes only while sound is on', async () => {
    const { player, sources } = setup()
    await player.chime('/audio/chime')
    expect(sources).toHaveLength(0)
    await player.play('/audio/x')
    await player.chime('/audio/chime')
    expect(sources.map((source) => source.loop)).toEqual([true, false])
  })
})
