import type { ReactNode } from 'react'
import { seededTilt } from '@/lib/seededTilt'
import { Doodle } from './Doodle'
import { Handwritten } from './Handwritten'

type Props = {
  id: string
  /** A real photo or drawing from public/, credited in content/image-credits.json. */
  src?: string
  /** Leave empty when the picture is decoration. */
  alt?: string
  caption?: string
  tape?: ReactNode
  /** With no photo: the paper object in the window. Never a gradient stand-in. */
  children?: ReactNode
  tilt?: boolean | number
  className?: string
}

export function Polaroid({ id, src, alt = '', caption, tape, children, tilt = 6, className = '' }: Props) {
  const rotate = tilt ? `${seededTilt(id, tilt === true ? 2 : tilt)}deg` : undefined
  return (
    <figure className={`polaroid ${className}`} style={{ rotate }}>
      {tape}
      <div className={src ? 'ph' : 'ph ph-paper'}>
        {src ? (
          // Sized by the frame, so nothing moves when it arrives.
          <img src={src} alt={alt} width={420} height={420} loading="lazy" decoding="async" />
        ) : (
          (children ?? <Doodle name="leaf" size={64} />)
        )}
      </div>
      {caption && (
        <figcaption>
          <Handwritten>{caption}</Handwritten>
        </figcaption>
      )}
    </figure>
  )
}
