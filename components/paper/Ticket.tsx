import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  /** Short decorative words printed down the stub. */
  stub: string
  /** The stub has been torn off. */
  torn?: boolean
  /** What the torn state says in words. Announced when it happens. */
  tornLabel?: ReactNode
  size?: 'small' | 'large'
  className?: string
}

/** A kraft ticket with half-circle notches and a dashed tear line. */
export function Ticket({ children, stub, torn = false, tornLabel, size = 'small', className = '' }: Props) {
  return (
    <div className={`ticket ticket-${size}${torn ? ' is-torn' : ''} ${className}`}>
      <div className="ticket-main">
        <div className="ticket-body">{children}</div>
      </div>
      <div className="ticket-stub" aria-hidden="true">
        <span>{stub}</span>
      </div>
      <p role="status" className="ticket-note">
        {torn && tornLabel}
      </p>
    </div>
  )
}
