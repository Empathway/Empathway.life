/**
 * A pencil sketch of what is coming, the same size as the content.
 * Show it through useDelayedFlag, so quick loads never flash.
 */
export function Skeleton({ lines = 3, label = 'Loading…', className = '' }: { lines?: number; label?: string; className?: string }) {
  return (
    <div role="status" className={`skeleton ${className}`}>
      <span className="visually-hidden">{label}</span>
      {['title', ...Array.from({ length: lines }, (_, i) => `line-${i}`)].map((key) => (
        <svg key={key} aria-hidden="true" focusable="false" className={key === 'title' ? 'sketch sketch-title' : 'sketch'} viewBox="0 0 200 20" preserveAspectRatio="none">
          {/* Two loose pencil passes, as when a line is roughed in. */}
          <path d="M3 11c30-3 62 2 98-1s62 1 95-2" vectorEffect="non-scaling-stroke" />
          <path d="M9 13c44 1 70-3 112-1 24 1 42-2 66 0" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </div>
  )
}
