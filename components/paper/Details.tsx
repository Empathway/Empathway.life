/** Small real things: a paper clip, a push pin, a coffee ring. Decoration only. */

export function PaperClip({ className = '' }: { className?: string }) {
  const wire = 'M8 18v35a5 5 0 0 0 10 0V12a8 8 0 0 0-16 0v44a11 11 0 0 0 22 0V20'
  return (
    <svg aria-hidden="true" focusable="false" className={`clip ${className}`} viewBox="0 0 26 70" width="26" height="70" fill="none" strokeLinecap="round">
      <path d={wire} stroke="#6b7076" strokeWidth="2.8" />
      {/* The light catches the top left of the wire. */}
      <path d={wire} stroke="#b9bec4" strokeWidth="1.1" transform="translate(-.5 -.5)" />
    </svg>
  )
}

export function PushPin({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" className={`pin ${className}`} viewBox="0 0 24 24" width="24" height="24">
      <ellipse cx="14.5" cy="15.5" rx="8" ry="6.5" fill="#000" opacity=".35" />
      <circle cx="11" cy="11" r="9" fill="#a86a64" />
      <circle cx="10.3" cy="10.3" r="7" fill="#d79a92" />
      <ellipse cx="8" cy="7.6" rx="2.8" ry="2" fill="#efc4bd" transform="rotate(-35 8 7.6)" />
    </svg>
  )
}

export function CoffeeRing({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" className={`coffee-ring ${className}`} viewBox="0 0 160 160" width="150" height="150" fill="none" stroke="#c9a06e" strokeLinecap="round">
      <path strokeWidth="8" opacity=".09" d="M80 12c39-2 69 30 67 69s-32 68-70 66-65-32-64-68 29-66 67-67" />
      <path strokeWidth="1.6" opacity=".2" strokeDasharray="120 8 60 22 90 4" d="M82 8c41 1 70 34 68 73s-35 70-74 68-68-34-66-72 32-70 72-69" />
      <path strokeWidth="1" opacity=".16" strokeDasharray="44 60 80 30" d="M79 17c35-1 63 28 62 63s-28 63-63 63-60-29-60-62 27-63 61-64" />
      <path strokeWidth="3" opacity=".12" d="M139 118c4-5 7-12 9-18" />
      <circle cx="152" cy="132" r="2.200" fill="#c9a06e" stroke="none" opacity=".18" />
    </svg>
  )
}
