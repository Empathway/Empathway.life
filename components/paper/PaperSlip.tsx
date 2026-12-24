'use client'

import type { ButtonHTMLAttributes, CSSProperties } from 'react'
import { seededIndex, seededTilt } from '@/lib/seededTilt'
import { PushPin } from './Details'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onToggle' | 'id'> & {
  id: string
  pressed: boolean
  onToggle: (pressed: boolean) => void
}

/** A torn slip with a word on it. Choosing it straightens it and pins it. */
export function PaperSlip({ id, pressed, onToggle, className = '', style, children, ...rest }: Props) {
  return (
    <button
      {...rest}
      type="button"
      id={id}
      aria-pressed={pressed}
      className={`slip slip-${seededIndex(id, 3)} ${className}`}
      style={{ '--tilt': `${seededTilt(id, 2.5)}deg`, ...style } as CSSProperties}
      onClick={() => onToggle(!pressed)}
    >
      <span aria-hidden="true" className="slip-paper" />
      {pressed && <PushPin className="slip-pin" />}
      <span className="slip-word">{children}</span>
    </button>
  )
}
