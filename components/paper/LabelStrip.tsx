import { seededTilt } from '@/lib/seededTilt'

/** Label-maker tape. Decoration only. Type normal words; CSS makes the capitals. */
export function LabelStrip({
  children,
  tone = 'green',
  angle,
  className = '',
}: {
  children: string
  tone?: 'green' | 'rose'
  angle?: number
  className?: string
}) {
  return (
    <span className={`label-strip ${className}`} style={{ rotate: `${angle ?? seededTilt(children, 5)}deg` }}>
      <span className={`label-tape label-${tone}`}>{children}</span>
    </span>
  )
}
