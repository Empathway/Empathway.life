import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from 'react'
import { seededIndex, seededTilt } from '@/lib/seededTilt'

export const TORN_EDGES = 6

export type PaperProps = Omit<HTMLAttributes<HTMLElement>, "id"> & {
  variant?: 'plain' | 'ruled' | 'grid' | 'kraft'
  torn?: 'none' | 'top' | 'bottom'
  /** true tilts up to 2 degrees, a number sets the limit. Needs an id. */
  tilt?: boolean | number
  id?: string
  as?: ElementType
  /** The dashed line inside the sheet (DESIGN.md 7.4). */
  stitched?: boolean
  /** Straightens and lifts under the pointer. For sheets that can be opened. */
  lift?: boolean
  /** Tape, pins and clips. Kept outside the sheet, so a torn edge cannot cut them. */
  attached?: ReactNode
}

/**
 * A sheet of paper. A torn edge is cut with clip-path, which would cut the
 * shadow too, so the shadow sits on this outer element (DESIGN.md 8.2).
 */
export function Paper({
  variant = 'plain',
  torn = 'none',
  tilt = false,
  id,
  as: Tag = 'div',
  stitched = false,
  lift = false,
  attached,
  className = '',
  style,
  children,
  ...rest
}: PaperProps) {
  const rotate = tilt && id ? `${seededTilt(id, tilt === true ? 2 : tilt)}deg` : undefined
  const edge = torn === 'none' ? '' : ` torn torn-${torn} torn-${seededIndex(id ?? variant, TORN_EDGES)}`
  return (
    <Tag {...rest} id={id} className={`paper-wrap${edge}${lift ? ' paper-lift' : ''}${rotate ? ' tilted' : ''} ${className}`} style={{ '--tilt': rotate, ...style } as CSSProperties}>
      <div className={`paper paper-${variant}`}>
        {stitched && <span aria-hidden="true" className="stitch" />}
        {children}
      </div>
      {attached}
    </Tag>
  )
}
