import type { ReactNode } from 'react'
import { seededTilt } from '@/lib/seededTilt'

/** Body font. For a few decorative words, put <Handwritten> inside. */
export function StickyNote({
  id,
  tone = 'yellow',
  className = '',
  children,
}: {
  id: string
  tone?: 'yellow' | 'pink'
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`sticky-note sticky-${tone} ${className}`} style={{ rotate: `${seededTilt(id, 5)}deg` }}>
      <div className="sticky-paper">{children}</div>
    </div>
  )
}
