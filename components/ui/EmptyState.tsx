import type { ReactNode } from 'react'
import { PushPin } from '@/components/paper/Details'

/** One pinned card that says what to do next (DESIGN.md 15.3). */
export function EmptyState({
  title,
  children,
  actions,
  headingLevel = 2,
}: {
  title: string
  children?: ReactNode
  actions: ReactNode
  headingLevel?: 2 | 3
}) {
  const Heading = `h${headingLevel}` as const
  return (
    <div className="index-card empty-state">
      <PushPin />
      <Heading className="index-title">{title}</Heading>
      <div className="index-body">{children}</div>
      <div className="empty-actions">{actions}</div>
    </div>
  )
}
