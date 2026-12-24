'use client'

import { useEffect } from 'react'
import { reducedMotionNow } from '@/lib/useReducedMotion'

/**
 * DESIGN.md 10.3: a pencil ring glides from the last focused thing to the next.
 * It is an extra: the real focus ring is there at once and is never hidden.
 */
export function FocusGlide() {
  useEffect(() => {
    let from: DOMRect | null = null
    let ring: HTMLElement | null = null

    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement
      ring?.remove()
      if (!target.matches(':focus-visible')) {
        from = null
        return
      }
      const to = target.getBoundingClientRect()
      if (from && !reducedMotionNow()) {
        ring = document.createElement('div')
        ring.className = 'focus-glide'
        ring.setAttribute('aria-hidden', 'true')
        ring.style.cssText = `left:${to.left + window.scrollX}px;top:${to.top + window.scrollY}px;width:${to.width}px;height:${to.height}px`
        document.body.append(ring)
        const done = ring
        ring
          .animate(
            [
              { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, opacity: 0.9 },
              { transform: 'translate(0, 0)', opacity: 0 },
            ],
            { duration: 200, easing: 'cubic-bezier(.22, .61, .36, 1)' },
          )
          .finished.finally(() => done.remove())
          .catch(() => {})
      }
      from = to
    }
    // The rectangle is relative to the window, so scrolling makes it stale.
    const forget = () => {
      from = document.activeElement instanceof HTMLElement ? document.activeElement.getBoundingClientRect() : null
    }

    document.addEventListener('focusin', onFocus)
    window.addEventListener('scroll', forget, { passive: true })
    return () => {
      document.removeEventListener('focusin', onFocus)
      window.removeEventListener('scroll', forget)
      ring?.remove()
    }
  }, [])
  return null
}
