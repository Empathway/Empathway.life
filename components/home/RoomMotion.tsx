'use client'

import { useEffect } from 'react'
import { reducedMotionNow } from '@/lib/useReducedMotion'

/** The most a card turns towards the mouse, each way (DESIGN.md 2.4). */
const TILT = 5

/**
 * The rooms' movement (DESIGN.md 12.1): the cards land once, then lean a little
 * towards the mouse, and Reset's circle takes two breaths. The still page is
 * what the server sends; nothing here runs while movement is reduced.
 */
export function RoomMotion() {
  useEffect(() => {
    const root = document.documentElement
    const area = document.querySelector<HTMLElement>('.rooms-area')
    if (!area) return
    const rooms = [...area.querySelectorAll<HTMLElement>('.room')]

    const settle = () => {
      if (area.hasAttribute('data-land')) area.setAttribute('data-land', 'done')
    }
    // Cards already on screen stay where they are: only ones still to come can land.
    if (!reducedMotionNow() && area.getBoundingClientRect().top > window.innerHeight) area.setAttribute('data-land', 'wait')

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || reducedMotionNow()) return
        if (area.getAttribute('data-land') === 'wait') area.setAttribute('data-land', 'land')
        area.setAttribute('data-breathe', '')
        seen.disconnect()
      },
      { rootMargin: '0px 0px -15% 0px' },
    )
    seen.observe(area)

    // The pointer is followed on each card's place, which never moves, so a
    // leaning edge cannot slip out from under it and make the card flicker.
    const places = rooms.map((room) => room.parentElement!)
    const level = (room: HTMLElement) => (room.style.transform = '')
    const lean = (event: PointerEvent) => {
      const place = event.currentTarget as HTMLElement
      const room = place.firstElementChild as HTMLElement
      if (event.pointerType !== 'mouse' || window.innerWidth <= 520 || reducedMotionNow()) return
      const box = place.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - 0.5
      const y = (event.clientY - box.top) / box.height - 0.5
      const turn = (value: number) => (Math.max(-0.5, Math.min(0.5, value)) * 2 * TILT).toFixed(2)
      // The corner under the mouse comes forward.
      room.style.transform = `perspective(1000px) rotateX(${turn(y)}deg) rotateY(${turn(-x)}deg)`
    }
    const leave = (event: PointerEvent) => level((event.currentTarget as HTMLElement).firstElementChild as HTMLElement)
    for (const place of places) {
      place.addEventListener('pointermove', lean)
      place.addEventListener('pointerleave', leave)
    }
    // Nobody waits for an animation: the keyboard gets the card at once.
    area.addEventListener('focusin', settle)
    const motion = new MutationObserver(() => {
      if (!reducedMotionNow()) return
      settle()
      rooms.forEach(level)
    })
    motion.observe(root, { attributeFilter: ['data-motion'] })

    return () => {
      seen.disconnect()
      motion.disconnect()
      area.removeEventListener('focusin', settle)
      for (const place of places) {
        place.removeEventListener('pointermove', lean)
        place.removeEventListener('pointerleave', leave)
      }
      rooms.forEach(level)
      area.removeAttribute('data-land')
      area.removeAttribute('data-breathe')
    }
  }, [])
  return null
}
