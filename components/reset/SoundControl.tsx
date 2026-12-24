'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import words from '@/content/reset/sound.json'
import { createPlayer, type Player } from '@/lib/sound'
import './sound.css'

type Sound = { id: string; label: string; file: string | null }

/** Only sounds we have a recording of. With none, the control is not there at all. */
const recordings = (words.sounds as Sound[]).filter((sound): sound is Sound & { file: string } => sound.file !== null)

/** One player per exercise. Leaving the exercise fades it out. */
export function useSound(): Player {
  const [player] = useState(() => createPlayer())
  useEffect(() => player.stop, [player])
  return player
}

/** The soft chime at the end of the timer, if sound is on and there is a recording. */
export const chime = (player: Player) => {
  const file = words.chime as string | null
  if (file) void player.chime(file)
}

export function SoundControl({ player }: { player: Player }) {
  const [on, setOn] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [volume, setVolume] = useState(60)

  if (recordings.length === 0) return null

  return (
    <div className="sound">
      <Button
        kind="text"
        aria-expanded={open || on !== null}
        onClick={() => {
          if (on === null) return setOpen(!open)
          player.stop()
          setOn(null)
          setOpen(false)
        }}
      >
        {on === null ? words.off : words.on}
      </Button>
      {(open || on !== null) && (
        <div className="sound-choices">
          {recordings.map((sound) => (
            <Button
              key={sound.id}
              kind="secondary"
              aria-pressed={on === sound.id}
              onClick={() => {
                setOn(sound.id)
                void player.play(sound.file)
              }}
            >
              {sound.label}
            </Button>
          ))}
          <label className="sound-volume">
            {words.volume}
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(event) => {
                setVolume(Number(event.target.value))
                player.volume(Number(event.target.value) / 100)
              }}
            />
          </label>
        </div>
      )}
    </div>
  )
}
