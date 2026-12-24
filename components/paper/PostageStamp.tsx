import { seededTilt } from '@/lib/seededTilt'

export const MARK = { src: '/logo/mark-cream.webp', width: 210, height: 180 } as const

/** A stamp with the logo mark. Decoration only. */
export function PostageStamp({ text = 'empathway', angle, className = '' }: { text?: string; angle?: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`stamp ${className}`} style={{ rotate: `${angle ?? seededTilt(text, 10)}deg` }}>
      <span className="stamp-paper">
        <span className="stamp-face">
          <img src={MARK.src} alt="" width={MARK.width} height={MARK.height} loading="lazy" decoding="async" />
          <span translate="no">{text}</span>
        </span>
      </span>
    </span>
  )
}
