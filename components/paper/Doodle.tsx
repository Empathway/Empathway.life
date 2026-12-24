/**
 * Pen drawings with uneven lines and round ends (DESIGN.md 9.2). Decoration by
 * default: give the control or note beside it a visible word.
 */
const shapes = {
  star: { box: '0 0 40 40', d: 'M20.4 3.6 24 14.8l13 1.1-10 7.6 3.8 12.3-10.6-7.2-10.9 7.7 4-12.9L3.2 15.6l12.6-.4 4.6-11.6' },
  starFilled: { box: '0 0 40 40', d: 'M20.4 3.6 24 14.8l13 1.1-10 7.6 3.8 12.3-10.6-7.2-10.9 7.7 4-12.9L3.2 15.6l12.6-.4Z', filled: true },
  heart: { box: '0 0 100 60', d: 'M50 52C22 36 6 22 16 10c8-8 24-4 33 9C60 6 76 2 84 10c10 12-4 24-33 43' },
  spiral: { box: '0 0 60 60', d: 'M30 30c0-3 4-3 4 0 0 6-9 6-9 0 0-9 14-9 14 0 0 12-19 12-19 0 0-15 24-15 24 0 0 17-27 19-29 5' },
  leaf: { box: '0 0 64 120', d: 'M34 118C30 90 34 60 30 6M31 92C18 88 10 78 8 68c12 2 20 12 23 24M32 70c14-4 22-14 24-24-12 2-20 12-24 24M31 48c-11-4-17-14-19-22 10 2 17 10 19 22M30 26c8-4 12-12 14-18-8 2-13 8-14 18' },
  arrow: { box: '0 0 60 30', d: 'M4 5c17 1 34 8 48 19M41 25.5l12-.5-3.4-11.4' },
  check: { box: '0 0 24 24', d: 'M3.5 13.2c2.5 1.8 4.2 3.6 5.6 6C12 13 15.8 8.2 21 4.4' },
  warning: { box: '0 0 24 24', d: 'M12.3 3.2 22 20.3c-6.6.6-13.4.5-20 .1L11.6 3.4M12 9.4l.2 5.2M12.1 17.6v.2' },
  scribble: { box: '0 0 44 16', d: 'M2 10c4-7 8-8 7-2s3 7 7 0 8-7 6-1 4 6 8 0 7-6 6-1 3 4 6 1' },
} as const

export type DoodleName = keyof typeof shapes

export function Doodle({ name, size = 40, className = '' }: { name: DoodleName; size?: number; className?: string }) {
  const shape: { box: string; d: string; filled?: boolean } = shapes[name]
  const [, , width = 1, height = 1] = shape.box.split(' ').map(Number)
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`doodle ${className}`}
      viewBox={shape.box}
      width={size}
      height={(size * height) / width}
      fill={shape.filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={(2 * width) / size}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={shape.d} pathLength={100} />
    </svg>
  )
}
