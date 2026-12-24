import type { ReactNode } from 'react'
import { Doodle } from '@/components/paper/Doodle'

/**
 * A polite announcement. Keep it mounted and change its children: a live region
 * added together with its words may not be read. Only the crisis card interrupts.
 */
export function StatusMessage({
  tone = 'info',
  children,
  action,
}: {
  tone?: 'info' | 'success' | 'error'
  children?: ReactNode
  /** Every failure has a next step (DESIGN.md 15.3). */
  action?: ReactNode
}) {
  return (
    <div role="status" className="status-region">
      {children && (
        <div className={`status status-${tone}`}>
          {tone !== 'info' && <Doodle name={tone === 'error' ? 'warning' : 'check'} size={22} className={tone === 'success' ? 'draw-tick' : ''} />}
          <p>{children}</p>
          {action}
        </div>
      )}
    </div>
  )
}
