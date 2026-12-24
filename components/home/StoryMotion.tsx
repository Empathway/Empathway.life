'use client'

import { useEffect } from 'react'
import { camera, chapterAt, handAt, LIFT, ORIGIN_Y, PERSPECTIVE, REST, sheetState } from '@/lib/home/story'
import { reducedMotionNow } from '@/lib/useReducedMotion'

/** How far each piece of a sheet's decoration leans outwards as it comes forward. */
const DEPTH = [0.3, 0.12, 0.45, 0.2, 0.36, 0.16, 0.26]

type Piece = { el: HTMLElement; x: number; y: number; depth: number }
type Sheet = { el: HTMLElement; paper: HTMLElement; pieces: Piece[] }

/**
 * The scroll story (DESIGN.md 12.1), laid on top of the still page. It runs only
 * while movement is allowed and every sheet fits on the screen; otherwise the
 * page is left exactly as the server sent it. The page scrolls natively: nothing
 * here snaps, locks or moves it, except to show a link that has been given focus.
 *
 * Layout is read only when something changes size. A scroll frame reads scrollY
 * and writes transforms and opacity.
 */
export function StoryMotion() {
  useEffect(() => {
    const root = document.documentElement
    const story = document.querySelector<HTMLElement>('[data-home="story"]')
    const stage = story?.querySelector<HTMLElement>('.home-stage')
    const header = document.querySelector<HTMLElement>('.site-header')
    if (!story || !stage) return

    const sheets: Sheet[] = [...story.querySelectorAll<HTMLElement>('[data-home-sheet]')].map((el) => ({
      el,
      paper: el.querySelector<HTMLElement>(':scope > .paper-wrap')!,
      pieces: [],
    }))
    const dots = [...story.querySelectorAll<HTMLElement>('.story-dots i')]
    // The dotted hand: absent when SHOW_HAND is off.
    const hand = story.querySelector<HTMLElement>('.story-hand')
    const arm = hand?.querySelector<HTMLElement>('.hand-arm') ?? null
    const memory = hand?.querySelector<HTMLElement>('.hand-memory') ?? null
    let restTop = 0
    let armWidth = 0

    let on = false
    let startY = 0
    let range = 1
    let frame = 0
    let measuring = 0
    let laidOutFor = ''
    let idle = 0
    let mouseX = 0
    let mouseY = 0
    let turnX = 0
    let turnY = 0

    const progress = () => Math.min(1, Math.max(0, (window.scrollY - startY) / range))
    const restY = (index: number) => (index === 0 ? 0 : Math.round(startY + REST[index]! * range))

    function render() {
      frame = 0
      if (!on) return
      const p = progress()
      const cam = camera(p)
      turnX += (mouseX - turnX) * 0.07
      turnY += (mouseY - turnY) * 0.07
      let reading = false
      sheets.forEach((sheet, index) => {
        const { rel, depth: drawn, leaving, opacity, reading: readable } = sheetState(index, cam)
        const shown = opacity > 0.01
        reading ||= readable
        sheet.el.style.opacity = opacity.toFixed(3)
        // Faded sheets stay in the page: the keyboard and screen readers reach them.
        sheet.el.style.pointerEvents = opacity > 0.6 ? '' : 'none'
        // A sheet's buttons are seen only when the sheet is nearly all there: they
        // go first as it leaves and come last as it arrives.
        sheet.el.style.setProperty('--actions', Math.max(0, opacity * 4 - 3).toFixed(2))
        if (!shown) return
        const near = Math.min(rel, PERSPECTIVE - 500)
        sheet.el.style.transform =
          Math.abs(drawn) < 0.5 && !leaving
            ? ''
            : `perspective(${PERSPECTIVE}px) translate3d(0, ${(-leaving * LIFT).toFixed(1)}px, ${drawn.toFixed(1)}px)`
        const forward = Math.max(0, PERSPECTIVE / (PERSPECTIVE - near) - 1)
        for (const { el, x, y, depth } of sheet.pieces) {
          const k = forward * depth
          const dx = x * k + turnX * depth * 24
          const dy = y * k + turnY * depth * 16
          const still = Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1 && Math.abs(turnX) < 0.002 && Math.abs(turnY) < 0.002
          el.style.transform = still
            ? ''
            : `perspective(${PERSPECTIVE}px) translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotateY(${(turnX * 7).toFixed(2)}deg) rotateX(${(-turnY * 5).toFixed(2)}deg)`
        }
      })
      if (arm && memory && armWidth) {
        const { shown, down, up } = handAt(p)
        // The drawing is 300 wide; its fingertips are 572 down it.
        const k = armWidth / 300
        const reach = restTop - 572 * k + 8
        const away = restTop + 600
        hand!.style.opacity = (shown * sheetState(1, cam).opacity).toFixed(3)
        arm.style.transform = `translateY(${(reach - (1 - down) * (reach + 620 * k) - up * away).toFixed(1)}px)`
        memory.style.transform = `translateY(${(restTop - up * away).toFixed(1)}px) rotate(${(-5 + up * 12).toFixed(1)}deg)`
      }
      // Stage furniture is shown only beside a sheet at rest: a sheet flying past would be under it.
      story!.toggleAttribute('data-reading', reading)
      story!.toggleAttribute('data-started', p > 0.04)
      const chapter = chapterAt(p)
      dots.forEach((dot, index) => dot.toggleAttribute('data-on', index === chapter))
      if (Math.abs(mouseX - turnX) > 0.002 || Math.abs(mouseY - turnY) > 0.002) request()
    }

    function request() {
      if (on && !frame) frame = requestAnimationFrame(render)
    }

    function clearStyles() {
      for (const sheet of sheets) {
        sheet.el.removeAttribute('style')
        for (const { el } of sheet.pieces) el.style.transform = ''
        sheet.pieces = []
      }
      for (const name of ['data-story', 'data-reading', 'data-started', 'data-moving', 'data-hint', 'style']) story!.removeAttribute(name)
      root.removeAttribute('data-home-story')
      for (const el of [hand, arm, memory]) el?.removeAttribute('style')
      armWidth = 0
    }

    /** Turns the story on if it may run and fits. Reads layout; never in a scroll frame. */
    function layout() {
      clearStyles()
      root.removeAttribute('data-story-none')
      if (reducedMotionNow()) return false
      root.setAttribute('data-home-story', '')
      const top = header?.offsetHeight ?? 0
      story!.style.setProperty('--story-top', `${top}px`)

      // Roomy first, then tighter for short screens. If neither fits (very large
      // text, a phone held sideways) the still page is the better page.
      const fits = ['on', 'compact'].some((mode) => {
        story!.setAttribute('data-story', mode)
        // 1.06 is the most a sheet grows while it is being read.
        return sheets.every((sheet) => sheet.paper.offsetHeight * 1.06 <= stage!.clientHeight - 8)
      })
      if (!fits) {
        // The still page as sent: no room kept for a story (styles/home.css).
        root.setAttribute('data-story-none', '')
        clearStyles()
        return false
      }

      const height = stage!.clientHeight
      for (const [index, sheet] of sheets.entries()) {
        const originX = sheet.el.offsetWidth / 2
        const originY = height * ORIGIN_Y - sheet.el.offsetTop
        sheet.el.style.transformOrigin = `${originX}px ${originY}px`
        sheet.el.style.zIndex = String(sheets.length - index)
        sheet.pieces = [...sheet.el.querySelectorAll<HTMLElement>('.home-piece')]
          .filter((el) => el.offsetParent)
          .map((el, i) => {
            const inner = el.firstElementChild as HTMLElement | null
            const x = el.offsetLeft + (inner ? inner.offsetLeft + inner.offsetWidth / 2 : el.offsetWidth / 2)
            return { el, x: x - originX, y: el.offsetTop + el.offsetHeight / 2 - originY, depth: DEPTH[i % DEPTH.length]! }
          })
      }
      restTop = height * 0.58
      armWidth = arm?.offsetWidth ?? 0
      // The scroll hint needs a clear strip under the first sheet.
      const first = sheets[0]!
      story!.toggleAttribute('data-hint', height - (first.el.offsetTop + first.el.offsetHeight) >= 72)
      startY = story!.getBoundingClientRect().top + window.scrollY - top
      range = Math.max(1, story!.offsetHeight - height)
      return true
    }

    /**
     * What the layout depends on. The root's height is the small viewport, so a
     * phone's toolbar sliding away mid-scroll changes nothing here.
     */
    const shape = () => [root.clientWidth, root.clientHeight, header?.offsetHeight, ...sheets.map((sheet) => sheet.paper.offsetHeight)].join()

    /** Moves only if it must: a needless scrollTo would stop a swipe that is still gliding. */
    const jump = (top: number) => {
      if (Math.abs(window.scrollY - top) >= 1) window.scrollTo({ top, behavior: 'instant' })
    }

    /** Re-lays the page and keeps the visitor looking at the same thing. */
    function measure() {
      const was = on
      const y = window.scrollY
      const inStory = was && y < startY + range
      const chapter = chapterAt(progress())
      const after = document.getElementById('mood')
      const top = after?.getBoundingClientRect().top ?? 0

      on = layout()

      if (y > 0) {
        if (inStory) {
          if (on) jump(y)
          else if (chapter === 0) jump(0)
          else sheets[chapter]!.el.scrollIntoView({ behavior: 'instant', block: 'start' })
        } else if (after) {
          // Also when nothing changed: laying out again can have clamped the scroll.
          jump(window.scrollY + after.getBoundingClientRect().top - top)
        }
      }
      laidOutFor = shape()
      if (on) render()
      if (on && document.activeElement) showFocused(document.activeElement)
    }

    function queueMeasure() {
      if (!measuring)
        measuring = requestAnimationFrame(() => {
          measuring = 0
          if (shape() !== laidOutFor) measure()
        })
    }

    /** A link on a sheet that cannot be seen: go to where it can (DESIGN.md 12.1). */
    function showFocused(target: Element) {
      if (!on) return
      const index = sheets.findIndex((sheet) => sheet.el.contains(target))
      if (index < 0) return
      const box = target.getBoundingClientRect()
      const inView = box.top >= (header?.getBoundingClientRect().bottom ?? 0) && box.bottom <= window.innerHeight
      if (sheetState(index, camera(progress())).reading && inView) return
      window.scrollTo({ top: restY(index), behavior: 'instant' })
      render()
    }

    const onFocus = (event: FocusEvent) => showFocused(event.target as Element)
    const onScroll = () => {
      if (!on) return
      story.setAttribute('data-moving', '')
      window.clearTimeout(idle)
      idle = window.setTimeout(() => story.removeAttribute('data-moving'), 200)
      request()
    }
    const onPointer = (event: PointerEvent) => {
      // Mouse only, and not on phones (DESIGN.md 12.1).
      if (!on || event.pointerType !== 'mouse' || window.innerWidth <= 520) return
      mouseX = event.clientX / window.innerWidth - 0.5
      mouseY = event.clientY / window.innerHeight - 0.5
      request()
    }

    // The switch in the footer, or the device setting, while the page is open.
    const motion = new MutationObserver(measure)
    motion.observe(root, { attributeFilter: ['data-motion'] })
    // Fonts arriving, larger text, a turned phone.
    const sizes = new ResizeObserver(queueMeasure)
    for (const sheet of sheets) sizes.observe(sheet.paper)
    sizes.observe(stage)
    if (header) sizes.observe(header)
    window.addEventListener('resize', queueMeasure)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    story.addEventListener('focusin', onFocus)
    measure()
    // An address with a place in it: the story above has just changed height.
    if (on && window.location.hash) document.querySelector(window.location.hash.replace(/[^#\w-]/g, ''))?.scrollIntoView({ behavior: 'instant' })

    return () => {
      motion.disconnect()
      sizes.disconnect()
      window.removeEventListener('resize', queueMeasure)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
      story.removeEventListener('focusin', onFocus)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(measuring)
      window.clearTimeout(idle)
      on = false
      clearStyles()
      root.removeAttribute('data-story-none')
    }
  }, [])
  return null
}
