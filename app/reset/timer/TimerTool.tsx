'use client'

import { useEffect, useRef, useState } from 'react'
import { chime, SoundControl, useSound } from '@/components/reset/SoundControl'
import { ToolFrame, type ToolControls } from '@/components/reset/ToolFrame'
import { Button } from '@/components/ui/Button'
import { pages } from '@/content/copy'
import words from '@/content/reset/timer.json'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { add, clockFace, DEFAULT_MINUTES, left, MAX_MINUTES, MIN_MINUTES, pause, QUICK, resume, start, type Countdown } from './time'
import './timer.css'

const RADIUS = 150
const AROUND = 2 * Math.PI * RADIUS
const minutesLabel = (minutes: number) => `${minutes}\u00a0${words.unit}`

export function TimerTool() {
  // Kept above the frame, so that it survives "Again". Never stored.
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES)
  return (
    <ToolFrame tool="timer" end={words.end}>
      {(controls) => <Timer {...controls} minutes={minutes} setMinutes={setMinutes} />}
    </ToolFrame>
  )
}

type Props = ToolControls & { minutes: number; setMinutes: (minutes: number) => void }

function Timer(props: Props) {
  const [started, setStarted] = useState(false)
  const { minutes, setMinutes, stop } = props

  if (started) return <Running {...props} />

  return (
    <div className="timer-before">
      <noscript>
        <style>{'.timer-start { display: none }'}</style>
      </noscript>
      <label htmlFor="timer-minutes">{words.question}</label>
      <p className="timer-value" aria-hidden="true">
        {minutesLabel(minutes)}
      </p>
      <input
        id="timer-minutes"
        name="minutes"
        type="range"
        min={MIN_MINUTES}
        max={MAX_MINUTES}
        step={1}
        value={minutes}
        aria-valuetext={minutesLabel(minutes)}
        onChange={(event) => setMinutes(Number(event.target.value))}
      />
      <div className="timer-quick">
        {QUICK.map((quick) => (
          <Button key={quick} kind="secondary" aria-pressed={minutes === quick} onClick={() => setMinutes(quick)}>
            {minutesLabel(quick)}
          </Button>
        ))}
      </div>
      <div className="tool-controls">
        <Button className="timer-start" onClick={() => setStarted(true)}>
          {words.start}
        </Button>
        {stop}
      </div>
    </div>
  )
}

function Running({ finish, stop, minutes }: Props) {
  const reduced = useReducedMotion()
  const sound = useSound()
  const [timer, setTimer] = useState<Countdown>(() => start(minutes, performance.now()))
  const [remaining, setRemaining] = useState(timer.total)
  const face = useRef<HTMLHeadingElement>(null)
  const ended = useRef(finish)
  const paused = timer.pausedLeft !== null

  useEffect(() => {
    ended.current = finish
  })
  useEffect(() => face.current?.focus(), [])

  // Timeouts, not animation frames: they still run, if rarely, in a hidden tab.
  useEffect(() => {
    let next: ReturnType<typeof setTimeout> | undefined
    const look = () => {
      clearTimeout(next)
      const ms = left(timer, performance.now())
      setRemaining(ms)
      if (ms <= 0) {
        chime(sound)
        return ended.current()
      }
      // Wake just after the shown second changes.
      if (timer.pausedLeft === null) next = setTimeout(look, (ms % 1000 || 1000) + 10)
    }
    look()
    document.addEventListener('visibilitychange', look)
    return () => {
      clearTimeout(next)
      document.removeEventListener('visibilitychange', look)
    }
  }, [timer, sound])

  // The time shows in the page title.
  const shown = clockFace(remaining)
  useEffect(() => {
    document.title = `${shown} · ${pages['/reset/timer'].title}`
  }, [shown])
  useEffect(
    () => () => {
      document.title = pages['/reset/timer'].title
    },
    [],
  )

  // With less movement the ring stays whole and only the figures change.
  const part = reduced ? 1 : remaining / timer.total

  return (
    <div className="timer-run tool-screen" data-fade="">
      <div className="timer-dial">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 320 320">
          <circle className="timer-track" cx="160" cy="160" r={RADIUS} />
          {part > 0 && <circle className="timer-line" cx="160" cy="160" r={RADIUS} strokeDasharray={`${part * AROUND} ${AROUND}`} transform="rotate(-90 160 160)" />}
        </svg>
        <h2 ref={face} tabIndex={-1} className="timer-time">
          {shown}
        </h2>
      </div>
      <div className="tool-controls">
        <Button onClick={() => setTimer((now) => (now.pausedLeft === null ? pause(now, performance.now()) : resume(now, performance.now())))}>
          {paused ? words.carryOn : words.pause}
        </Button>
        <Button kind="secondary" onClick={() => setTimer((now) => add(now, performance.now()))}>
          {words.add}
        </Button>
        {stop}
      </div>
      <SoundControl player={sound} />
    </div>
  )
}
