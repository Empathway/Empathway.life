'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { SoundControl, useSound } from '@/components/reset/SoundControl'
import { ToolFrame, type ToolControls } from '@/components/reset/ToolFrame'
import { toolName } from '@/components/reset/tools'
import { Button } from '@/components/ui/Button'
import words from '@/content/reset/breathe.json'
import { useReducedMotion } from '@/lib/useReducedMotion'
import './breathe.css'
import {
  breathAt,
  DEFAULT_MINUTES,
  elapsed,
  isHalfway,
  LENGTHS,
  minutesFromQuery,
  patternIds,
  pause,
  READY_MS,
  resume,
  SMALL,
  startWatch,
  toNoHolding,
  type Breath,
  type Minutes,
  type PatternId,
} from './timing'

/** Kept here, above the frame, so that they survive "Again". Never stored. */
type Choices = { pattern: PatternId; minutes: Minutes; announce: boolean; vibrate: boolean }

export function BreatheTool() {
  const [choices, setChoices] = useState<Choices>({ pattern: 'gentle', minutes: DEFAULT_MINUTES, announce: true, vibrate: false })
  const change = useCallback((next: Partial<Choices>) => setChoices((now) => ({ ...now, ...next })), [])

  // The page is static, so the address is read here, after it has loaded.
  useEffect(() => {
    const minutes = minutesFromQuery(window.location.search)
    if (minutes) change({ minutes })
  }, [change])

  return (
    <ToolFrame tool="breathe" end={words.end}>
      {(controls) => <Breathe {...controls} choices={choices} change={change} />}
    </ToolFrame>
  )
}

type Props = ToolControls & { choices: Choices; change: (next: Partial<Choices>) => void }

function Breathe(props: Props) {
  const [started, setStarted] = useState(false)
  const { choices, change, stop } = props

  if (started) return <Running {...props} />

  return (
    <div className="breathe-before">
      <noscript>
        <style>{'.breathe-start { display: none }'}</style>
      </noscript>
      <p className="breathe-intro">{words.intro}</p>
      <fieldset className="breathe-patterns">
        <legend>{words.patternLegend}</legend>
        {patternIds.map((id) => (
          <label key={id} className="breathe-choice">
            <input type="radio" name="pattern" value={id} checked={choices.pattern === id} onChange={() => change({ pattern: id })} />
            <span>{words.patterns[id].label}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="breathe-lengths">
        <legend>{words.lengthLegend}</legend>
        {LENGTHS.map((minutes) => (
          <label key={minutes} className="breathe-choice">
            <input type="radio" name="minutes" value={minutes} checked={choices.minutes === minutes} onChange={() => change({ minutes })} />
            <span>
              {`${minutes}\u00a0${words.lengthUnit}`}
            </span>
          </label>
        ))}
      </fieldset>
      <p className="breathe-caution">{words.caution}</p>
      <div className="tool-controls">
        <Button className="breathe-start" onClick={() => setStarted(true)}>
          {words.start}
        </Button>
        {stop}
      </div>
    </div>
  )
}

/** null while getting ready. */
type Shown = { breath: Breath; count: number; step: number } | null

function Running({ finish, stop, choices, change }: Props) {
  const reduced = useReducedMotion()
  const sound = useSound()
  const [session, setSession] = useState(() => ({
    pattern: choices.pattern,
    targetMs: choices.minutes * 60_000,
    watch: startWatch(performance.now()),
  }))
  const [shown, setShown] = useState<Shown>(null)
  const [halfway, setHalfway] = useState(false)
  const [canVibrate, setCanVibrate] = useState(false)
  const paused = session.watch.pausedAt !== null
  const fill = useRef<HTMLSpanElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const ended = useRef(finish)

  useEffect(() => {
    ended.current = finish
  })
  useEffect(() => heading.current?.focus(), [])
  // Phones only: a computer may say it can vibrate and then do nothing.
  useEffect(() => setCanVibrate('vibrate' in navigator && window.matchMedia('(pointer: coarse)').matches), [])

  // Draws from the clock. Frames only decide when to look at it.
  useEffect(() => {
    let frame = 0
    const draw = () => {
      const ms = elapsed(session.watch, performance.now()) - READY_MS
      const now = ms < 0 ? null : breathAt(session.pattern, ms, session.targetMs)
      if (now?.done) return ended.current()
      if (fill.current) fill.current.style.scale = String(reduced ? 1 : (now?.scale ?? SMALL))
      setShown((before) =>
        before?.step === now?.step && before?.count === now?.count && before?.breath === now?.breath
          ? before
          : now && { breath: now.breath, count: now.count, step: now.step },
      )
      setHalfway(isHalfway(ms, session.targetMs))
      if (!paused) frame = requestAnimationFrame(draw)
    }
    draw()
    // A frame may be a long time coming after the tab was hidden.
    const back = () => {
      if (document.visibilityState !== 'visible') return
      cancelAnimationFrame(frame)
      draw()
    }
    document.addEventListener('visibilitychange', back)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', back)
    }
  }, [session, paused, reduced])

  const togglePause = useCallback(
    () =>
      setSession((now) => ({
        ...now,
        watch: now.watch.pausedAt === null ? pause(now.watch, performance.now()) : resume(now.watch, performance.now()),
      })),
    [],
  )

  // Space pauses, unless it is meant for a button or a box that has focus.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== ' ' || event.repeat || event.defaultPrevented) return
      if (event.target instanceof Element && event.target.closest('a, button, input, dialog')) return
      event.preventDefault()
      togglePause()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePause])

  // Keep the screen on while breathing. Not offered by every browser, and may be refused.
  useEffect(() => {
    if (paused) return
    let lock: WakeLockSentinel | undefined
    let over = false
    const hold = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        lock = await navigator.wakeLock?.request('screen')
        if (over) await lock?.release()
      } catch {
        // Carrying on without it is fine.
      }
    }
    void hold()
    document.addEventListener('visibilitychange', hold)
    return () => {
      over = true
      document.removeEventListener('visibilitychange', hold)
      lock?.release().catch(() => {})
    }
  }, [paused])

  // One short buzz at each new phase, only if it was switched on.
  const step = shown?.step
  useEffect(() => {
    if (!choices.vibrate || paused || step === undefined) return
    try {
      navigator.vibrate?.(60)
    } catch {
      // Not supported: nothing to do.
    }
  }, [step, choices.vibrate, paused])

  const noHolding = () => {
    change({ pattern: 'noHolding' })
    if (session.pattern === 'noHolding') return
    setSession((now) => {
      const at = performance.now()
      const ran = elapsed(now.watch, at)
      const next = toNoHolding(now.pattern, ran - READY_MS, now.targetMs)
      const watch = { startedAt: (now.watch.pausedAt ?? at) - READY_MS - next.ms, pausedAt: now.watch.pausedAt }
      return { pattern: 'noHolding', targetMs: next.targetMs, watch }
    })
  }

  const word = shown ? words.words[shown.breath] : ''
  const line = shown === null ? words.ready : halfway ? words.halfway : ''

  return (
    <div className="breathe-run tool-screen" data-fade="">
      <h2 ref={heading} tabIndex={-1} className="breathe-now" aria-describedby="breathe-line">
        {toolName('breathe')} · {words.patterns[session.pattern].name} · {`${choices.minutes}\u00a0${words.lengthUnit}`}
      </h2>
      <p id="breathe-line" className="breathe-line">
        {line}
      </p>
      {/* Hidden from screen readers while the line below speaks the words, so they are not heard twice. */}
      <div className="breathe-circle" aria-hidden={choices.announce || undefined}>
        <span ref={fill} className="breathe-fill" />
        <span className="breathe-ring" />
        <span className="breathe-word">{word}</span>
        <span className="breathe-count">{shown?.count}</span>
      </div>
      <p className="visually-hidden" aria-live="polite" data-announce="">
        {choices.announce ? word : ''}
      </p>
      <p className="breathe-caution">{words.caution}</p>
      <div className="tool-controls">
        <Button onClick={togglePause}>{paused ? words.carryOn : words.pause}</Button>
        {stop}
      </div>
      <div className="breathe-options">
        <Button kind="text" aria-pressed={session.pattern === 'noHolding'} onClick={noHolding}>
          {words.patterns.noHolding.name}
        </Button>
        <Switch on={choices.announce} onChange={(announce) => change({ announce })}>
          {words.screenReaderWords}
        </Switch>
        <SoundControl player={sound} />
        {canVibrate && (
          <Switch on={choices.vibrate} onChange={(vibrate) => change({ vibrate })}>
            {words.vibration}
          </Switch>
        )}
      </div>
    </div>
  )
}

/** "Vibration: off". The words say the state, as the footer's "Reduce movement" does. */
function Switch({ on, onChange, children }: { on: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <Button kind="text" onClick={() => onChange(!on)}>
      {children}: {on ? words.on : words.off}
    </Button>
  )
}
