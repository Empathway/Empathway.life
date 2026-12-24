'use client'

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { createHold, HOLD_MS, type HoldState } from '@/lib/holdToConfirm'
import { Button } from './Button'

type Props = {
  /** Words on the hold button. */
  label: string
  duration?: number
  onConfirm: () => void
  disabled?: boolean
  /** The other way, for people who cannot hold. Words from CONTENT.md 1. */
  askLabel?: string
  question?: string
  confirmLabel?: string
  keepLabel?: string
}

export function HoldToConfirm({
  label,
  duration = HOLD_MS,
  onConfirm,
  disabled = false,
  askLabel = 'Clear…',
  question = 'Clear everything you wrote? This can’t be undone.',
  confirmLabel = 'Clear it',
  keepLabel = 'Keep it',
}: Props) {
  const [state, setState] = useState<HoldState>('idle')
  const [asking, setAsking] = useState(false)
  const latest = useRef(onConfirm)
  const ask = useRef<HTMLButtonElement>(null)
  const keep = useRef<HTMLButtonElement>(null)
  const moveFocus = useRef(false)
  const [hold] = useState(() => createHold({ duration, onConfirm: () => latest.current(), onChange: setState }))

  useEffect(() => {
    latest.current = onConfirm
  }, [onConfirm])
  useEffect(() => () => hold.release(), [hold])
  useEffect(() => {
    // Focus goes to the safe answer on opening, and back to where it came from on closing.
    if (!moveFocus.current) return
    moveFocus.current = false
    ;(asking ? keep : ask).current?.focus()
  }, [asking])

  const close = () => {
    moveFocus.current = true
    setAsking(false)
  }

  const isHoldKey = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' '

  return (
    <div className="hold">
      <button
        type="button"
        className="btn btn-secondary hold-button"
        data-hold={state}
        disabled={disabled}
        style={{ '--hold-ms': `${duration}ms` } as CSSProperties}
        onPointerDown={(event) => {
          if (event.button === 0) hold.start()
        }}
        onPointerUp={hold.release}
        onPointerLeave={hold.release}
        onPointerCancel={hold.release}
        // A finger keeps its events after sliding off, so check where it is.
        onPointerMove={(event: PointerEvent<HTMLButtonElement>) => {
          if (event.pointerType === 'mouse') return
          const box = event.currentTarget.getBoundingClientRect()
          const { clientX: x, clientY: y } = event
          if (x < box.left || x > box.right || y < box.top || y > box.bottom) hold.release()
        }}
        onKeyDown={(event) => {
          if (!isHoldKey(event)) return
          event.preventDefault()
          if (!event.repeat) hold.start()
        }}
        onKeyUp={(event) => {
          if (!isHoldKey(event)) return
          event.preventDefault()
          hold.release()
        }}
        onBlur={hold.release}
        onContextMenu={(event) => event.preventDefault()}
      >
        <span className="btn-face" data-shown="true">
          {label}
        </span>
        <span aria-hidden="true" className="hold-line" />
      </button>

      {asking ? (
        <div
          role="group"
          aria-label={question}
          className="hold-ask"
          onKeyDown={(event) => {
            if (event.key === 'Escape') close()
          }}
        >
          <p>{question}</p>
          <div className="hold-answers">
            <Button
              kind="secondary"
              className="btn-danger"
              onClick={() => {
                onConfirm()
                close()
              }}
            >
              {confirmLabel}
            </Button>
            <Button ref={keep} kind="secondary" onClick={close}>
              {keepLabel}
            </Button>
          </div>
        </div>
      ) : (
        <Button
          ref={ask}
          kind="text"
          disabled={disabled}
          onClick={() => {
            moveFocus.current = true
            setAsking(true)
          }}
        >
          {askLabel}
        </Button>
      )}
    </div>
  )
}
