/**
 * The background sound (DESIGN.md 12.3): off until chosen, loaded only when
 * chosen, loops without a gap (Web Audio) and fades over 1 second. Only files
 * of our own are played. There are no recordings yet: see content/reset/sound.json.
 */
export const FADE_S = 1

export type Player = {
  play: (url: string) => Promise<void>
  stop: () => void
  volume: (value: number) => void
  /** A soft sound once, only while sound is on. */
  chime: (url: string) => Promise<void>
}

type Deps = {
  context: () => AudioContext
  load: (url: string) => Promise<ArrayBuffer>
}

const browser: Deps = {
  context: () => new AudioContext(),
  load: async (url) => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`no sound at ${url}`)
    return response.arrayBuffer()
  },
}

export function createPlayer({ context, load }: Deps = browser): Player {
  let audio: AudioContext | undefined
  let level = 0.6
  let playing: { source: AudioBufferSourceNode; gain: GainNode } | undefined
  // Counts choices, so that a slow load cannot start a sound that was since turned off.
  let wanted = 0

  const ramp = (gain: GainNode, to: number) => {
    const now = audio!.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(to, now + FADE_S)
  }

  const buffer = async (url: string) => (audio ??= context()).decodeAudioData(await load(url))

  const source = (data: AudioBuffer, loop: boolean, from: number) => {
    const node = audio!.createBufferSource()
    const gain = audio!.createGain()
    node.buffer = data
    node.loop = loop
    gain.gain.value = from
    node.connect(gain).connect(audio!.destination)
    node.start()
    return { source: node, gain }
  }

  const stop = () => {
    wanted++
    if (!playing) return
    ramp(playing.gain, 0)
    playing.source.stop(audio!.currentTime + FADE_S)
    playing = undefined
  }

  return {
    stop,
    async play(url) {
      stop()
      const mine = wanted
      try {
        const data = await buffer(url)
        if (mine !== wanted) return
        playing = source(data, true, 0)
        ramp(playing.gain, level)
      } catch {
        // No sound is always acceptable.
      }
    },
    volume(value) {
      level = value
      if (playing) ramp(playing.gain, value)
    },
    async chime(url) {
      if (!playing) return
      try {
        source(await buffer(url), false, level)
      } catch {
        // As above.
      }
    },
  }
}
