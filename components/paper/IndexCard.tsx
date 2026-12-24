'use client'

import { useId, type ReactNode } from 'react'
import { seededTilt } from '@/lib/seededTilt'
import { Button } from '@/components/ui/Button'
import { PushPin } from './Details'

type Props = {
  id: string
  title: ReactNode
  /** Always shown: date, place, one sentence. */
  children: ReactNode
  /** Shown when expanded. */
  details?: ReactNode
  expanded?: boolean
  onToggle?: (expanded: boolean) => void
  openLabel?: string
  closeLabel?: string
  headingLevel?: 2 | 3
  className?: string
}

/** A pinned card with a rose top line and blue rules. */
export function IndexCard({
  id,
  title,
  children,
  details,
  expanded = false,
  onToggle,
  openLabel = 'See details',
  closeLabel = 'Close',
  headingLevel = 3,
  className = '',
}: Props) {
  const panel = useId()
  const Heading = `h${headingLevel}` as const
  return (
    <article
      className={`index-card ${className}`}
      aria-labelledby={`${id}-title`}
      // The open card is straight, so long text is easy to read.
      style={{ rotate: expanded ? '0deg' : `${seededTilt(id, 1.6)}deg` }}
    >
      <PushPin />
      <Heading id={`${id}-title`} className="index-title">
        {title}
      </Heading>
      <div className="index-body">{children}</div>
      {details && (
        <>
          <div id={panel} className="index-body" hidden={!expanded}>
            {details}
          </div>
          <Button kind="text" aria-expanded={expanded} aria-controls={panel} onClick={() => onToggle?.(!expanded)}>
            {expanded ? closeLabel : openLabel}
          </Button>
        </>
      )}
    </article>
  )
}
