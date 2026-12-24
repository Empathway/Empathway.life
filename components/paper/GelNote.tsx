import { Doodle } from './Doodle'
import { Handwritten } from './Handwritten'
import { seededTilt } from '@/lib/seededTilt'

/** A note in white gel pen beside a piece, with a hand-drawn arrow. Decoration only. */
export function GelNote({
  children,
  arrow,
  angle,
  className = '',
}: {
  children: string
  arrow?: 'left' | 'right'
  angle?: number
  className?: string
}) {
  return (
    <span aria-hidden="true" className={`gel ${arrow ? `gel-${arrow}` : ''} ${className}`} style={{ rotate: `${angle ?? seededTilt(children, 6)}deg` }}>
      <Handwritten>{children}</Handwritten>
      {arrow && <Doodle name="arrow" size={56} />}
    </span>
  )
}
