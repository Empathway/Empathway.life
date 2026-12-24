import type { ReactNode } from 'react'

/** A kraft envelope with a letter showing above the folds. */
export function Envelope({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`envelope ${className}`}>
      <div className="envelope-back" aria-hidden="true" />
      <div className="envelope-letter">{children}</div>
      <div className="envelope-front" aria-hidden="true">
        <span className="fold fold-left" />
        <span className="fold fold-right" />
        <span className="fold-shadow">
          <span className="fold fold-bottom" />
        </span>
      </div>
    </div>
  )
}
