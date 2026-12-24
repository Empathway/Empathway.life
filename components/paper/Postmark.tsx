import { seededTilt } from '@/lib/seededTilt'

/** A rubber-stamped circle with two wavy bars. Decoration only. */
export function Postmark({ lines, angle, className = '' }: { lines: string[]; angle?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`postmark ${className}`}
      viewBox="0 0 200 112"
      width={200}
      height={112}
      style={{ rotate: `${angle ?? seededTilt(lines.join(' '), 14)}deg` }}
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        {/* Uneven pressure: the ring is drawn twice and neither pass is complete. */}
        <path strokeWidth="2.2" strokeDasharray="70 3 120 2 40 4 90 1" d="M56 3c29-.5 53 24 52.5 53.5S84 109.5 55 109 2.500 85 3 55.500 26 3.500 56 3Z" />
        <path strokeWidth="1" strokeDasharray="30 9 60 14 22 7" d="M57 9c26 1 46 22 45.500 47.500S81 103.500 55.500 103 8.500 82 9 55.500 31 8 57 9Z" />
        <path strokeWidth="2" d="M110 45c7-5 13 4 21 0s13-5 21-1 14 4 22-1 13-2 20 1" />
        <path strokeWidth="2" strokeDasharray="40 3 25 2" d="M110 66c8-4 12 4 21 1s14-6 22-1 13 3 21 0 13-4 21-1" />
      </g>
      <g fill="currentColor">
        {lines.map((line, i) => (
          <text key={line} x="56" y={56 + (i - (lines.length - 1) / 2) * 17 + 4} textAnchor="middle">
            {line}
          </text>
        ))}
      </g>
    </svg>
  )
}
