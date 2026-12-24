'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ToolFrame, type ToolControls } from '@/components/reset/ToolFrame'
import { Doodle } from '@/components/paper/Doodle'
import { toolName } from '@/components/reset/tools'
import { Button } from '@/components/ui/Button'
import words from '@/content/reset/body-scan.json'
import './body-scan.css'
import { SLOW_MS, moves } from './pace'

export function BodyScanTool() {
  // Kept above the frame, so that it survives "Again". Never stored.
  const [slow, setSlow] = useState(false)
  return (
    <ToolFrame tool="body-scan" end={words.end}>
      {(controls) => <BodyScan {...controls} slow={slow} setSlow={setSlow} />}
    </ToolFrame>
  )
}

type Props = ToolControls & { slow: boolean; setSlow: (slow: boolean) => void }

/** Ten short passages. 0 is the page before the first one. */
function BodyScan({ finish, stop, slow, setSlow }: Props) {
  const [at, setAt] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const headings = useRef<(HTMLElement | null)[]>([])
  const focusNext = useRef(false)
  const last = words.parts.length

  const go = useCallback(() => {
    if (at >= last) finish()
    else setAt(at + 1)
  }, [at, last, finish])

  /** A press: the new passage gets focus. */
  const press = () => {
    focusNext.current = true
    go()
  }

  // Without scrolling, so that the buttons stay under the finger.
  useEffect(() => {
    if (focusNext.current) headings.current[at]?.focus({ preventScroll: true })
    focusNext.current = false
  }, [at])

  // "Read at a slow pace". A passage is not used up while the page is out of sight.
  useEffect(() => {
    if (!slow || !moves(at, last)) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const wait = () => {
      clearTimeout(timer)
      if (document.visibilityState !== 'visible') return
      timer = setTimeout(() => {
        // Never pull focus away from the header or footer.
        focusNext.current = root.current?.contains(document.activeElement) ?? false
        setAt(at + 1)
      }, SLOW_MS)
    }
    wait()
    document.addEventListener('visibilitychange', wait)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', wait)
    }
  }, [slow, at, last])

  return (
    <div className="body-scan" ref={root}>
      {/* Stacked like the passages: at large text sizes the longest may take two lines. */}
      <div className="body-scan-step">
        <p data-shown={at === 0}>{toolName('body-scan')}</p>
        {words.parts.map((passage, i) => (
          <p key={passage.name} data-shown={at === i + 1}>
            {toolName('body-scan')} · {passage.name} · {i + 1} {words.of} {last}
          </p>
        ))}
      </div>
      <div aria-hidden="true" className="body-scan-line">
        <span style={{ scale: `${at / last} 1` }} />
      </div>

      {/* Every passage sits in the same cell. The longest sets the height, so the
          buttons below never move, at any width or text size. */}
      <div className="body-scan-passages">
        <p
          className="body-scan-before"
          data-shown={at === 0}
          tabIndex={-1}
          ref={(el) => {
            headings.current[0] = el
          }}
        >
          {words.before}
        </p>
        {words.parts.map((passage, i) => (
          <h2
            key={passage.name}
            data-shown={at === i + 1}
            tabIndex={-1}
            ref={(el) => {
              headings.current[i + 1] = el
            }}
          >
            {passage.text}
          </h2>
        ))}
      </div>

      <div className="tool-controls">
        <Button onClick={press}>
          {/* Both words take the room, so that the button keeps one size. */}
          <span className="body-scan-go">
            <span data-shown={at === 0}>{words.start}</span>
            <span data-shown={at > 0}>{words.next}</span>
          </span>
        </Button>
        {/* Hidden, not removed, before the first passage: nothing beside it may move. */}
        <Button kind="text" className="body-scan-skip" data-before={at === 0} onClick={press}>
          {words.skip}
        </Button>
        {/* The tick keeps its room when off, so that nothing moves. */}
        <Button
          kind="text"
          aria-pressed={slow}
          icon={<Doodle name="check" size={18} className={slow ? '' : 'invisible'} />}
          onClick={() => setSlow(!slow)}
        >
          {words.slow}
        </Button>
        {stop}
      </div>
    </div>
  )
}
