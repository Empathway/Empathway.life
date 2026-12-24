export type TapeKind = 'mustard' | 'stripe' | 'dots' | 'grid' | 'kraft'
export type TapePosition = 'top' | 'top-left' | 'top-right' | 'corner-left' | 'corner-right'

const angles: Record<TapePosition, number> = {
  top: -2.5,
  'top-left': -8,
  'top-right': 6,
  'corner-left': -38,
  'corner-right': 34,
}

/** Washi tape. At most two on one item (DESIGN.md 8.2). */
export function Tape({
  kind = 'mustard',
  position = 'top',
  angle = angles[position],
  width,
}: {
  kind?: TapeKind
  position?: TapePosition
  angle?: number
  width?: number
}) {
  return <span aria-hidden="true" className={`tape tape-${kind} tape-at-${position}`} style={{ rotate: `${angle}deg`, width }} />
}
