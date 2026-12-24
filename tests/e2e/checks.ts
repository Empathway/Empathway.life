/**
 * The page checks of DESIGN.md 21 and 22 that can be measured, run on every
 * page and state. checks.spec.ts (public) and checks.preview.spec.ts use it.
 */
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { shared } from '../../content/copy'
import chat from '../../content/chat-page.json' with { type: 'json' }
import breathe from '../../content/reset/breathe.json' with { type: 'json' }
import bodyScan from '../../content/reset/body-scan.json' with { type: 'json' }
import frame from '../../content/reset/frame.json' with { type: 'json' }
import ground from '../../content/reset/ground.json' with { type: 'json' }
import timer from '../../content/reset/timer.json' with { type: 'json' }
import write from '../../content/reset/write.json' with { type: 'json' }
import { expect, test } from './fixtures'

export type State = {
  name: string
  /** The address, then whatever it takes to reach the state. */
  open: (page: Page) => Promise<void>
  /** Home with movement: the story and the intro. */
  motion?: boolean
}

const main = (page: Page) => page.getByRole('main')
const press = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true }).click()

export const at = (path: string, name = path): State => ({
  name,
  open: async (page) => {
    await page.goto(path, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
  },
})

/** A tool page with the clock in the test's hands. */
const tool = (id: string, name: string, then: (page: Page) => Promise<void>): State => ({
  name: `/reset/${id}: ${name}`,
  open: async (page) => {
    await page.clock.install({ time: 0 })
    await page.goto(`/reset/${id}`)
    await page.clock.pauseAt(1000)
    await then(page)
    await page.clock.runFor(500)
    // Frames and timers must run again for the checks themselves.
    await page.clock.resume()
  },
})

const breatheOn = async (page: Page) => {
  await press(page, breathe.start)
  await page.clock.runFor(5000)
}
const breatheDone = async (page: Page) => {
  await breatheOn(page)
  await page.clock.runFor(130_000)
}
const groundDone = async (page: Page) => {
  for (let i = 0; i < ground.cards.length; i++) await press(page, ground.next)
}
const timerOn = async (page: Page) => {
  await press(page, timer.start)
  await page.clock.runFor(2000)
}
const timerDone = async (page: Page) => {
  await timerOn(page)
  await page.clock.runFor(6 * 60_000)
}
const scanOn = (page: Page) => press(page, bodyScan.start)
const scanDone = async (page: Page) => {
  await scanOn(page)
  for (let i = 0; i < bodyScan.parts.length; i++) await press(page, bodyScan.next)
}
const writing = (page: Page) => main(page).getByRole('textbox').fill('made-up words for a test')
const writeDone = async (page: Page) => {
  await writing(page)
  await press(page, write.next)
}
const worse = (done: (page: Page) => Promise<void>) => async (page: Page) => {
  await done(page)
  await press(page, frame.answers.worse.label)
  await expect(main(page).getByText(frame.answers.worse.reply)).toBeVisible()
}

export const toolStates: State[] = [
  tool('breathe', 'start', async () => {}),
  tool('breathe', 'running', breatheOn),
  tool('breathe', 'done', breatheDone),
  tool('breathe', 'worse', worse(breatheDone)),
  tool('ground', 'start', async () => {}),
  tool('ground', 'running', (page) => press(page, ground.next)),
  tool('ground', 'done', groundDone),
  tool('ground', 'worse', worse(groundDone)),
  tool('timer', 'start', async () => {}),
  tool('timer', 'running', timerOn),
  tool('timer', 'done', timerDone),
  tool('timer', 'worse', worse(timerDone)),
  tool('body-scan', 'start', async () => {}),
  tool('body-scan', 'running', scanOn),
  tool('body-scan', 'done', scanDone),
  tool('body-scan', 'worse', worse(scanDone)),
  tool('write', 'start', async () => {}),
  tool('write', 'running', writing),
  tool('write', 'done', writeDone),
  tool('write', 'worse', worse(writeDone)),
]

/** Home is three things: the still page, the story and the intro. */
export const homeStates: State[] = [
  at('/', '/: still'),
  {
    name: '/: story',
    motion: true,
    open: async (page) => {
      await page.addInitScript(() => sessionStorage.setItem('intro-seen', '1'))
      await page.goto('/', { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
    },
  },
]

const everyPage = [
  '/help', '/reset', '/workshops', '/sessions', '/chat', '/about',
  '/privacy', '/terms', '/accessibility', '/no-such-page', '/500', '/offline',
].map((path) => at(path))

export const publicStates: State[] = [...homeStates, ...everyPage, ...toolStates]

/** A made-up test word only (tests/safety/fixtures.ts). Never a real phrase. */
const madeUpMatch: State = {
  name: '/chat/made-up: after a match on a made-up test word',
  open: async (page) => {
    await at('/chat/made-up').open(page)
    const box = page.getByRole('textbox', { name: chat.boxLabel })
    await box.fill('test-level-2')
    await box.press('Control+Enter')
    await expect(page.locator('.crisis-card-region').getByRole('alert')).not.toBeEmpty()
    await expect(page.locator('.chat-scribble')).toHaveCount(0)
  },
}

export const previewStates: State[] = [
  ...homeStates,
  ...everyPage,
  ...toolStates,
  madeUpMatch,
  at('/sessions/demo'),
  at('/workshops/demo'),
  at('/workshops/demo?open=test-workshop-a', '/workshops/demo: a card open'),
  at('/workshops/demo/test-workshop-a'),
]

export const sizes = [
  { width: 320, height: 568 },
  { width: 375, height: 667 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
]

/** Two frames, so that a change of size is laid out and any script has answered it. */
const settle = (page: Page) =>
  page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))).catch(() => {})

/**
 * Sideways scroll, "Get help now" in view, and nothing lying over words.
 * Words are tested by asking what is on top at both ends and the middle of
 * every line of them, decoration included.
 */
export async function layout(page: Page): Promise<string[]> {
  const found: string[] = []
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  if (sideways > 0) found.push(`scrolls sideways by ${sideways} px`)

  await page.evaluate(() => window.scrollTo(0, 0))
  await settle(page)
  const helpShown = await page.evaluate((words) => {
    const link = [...document.querySelectorAll('header a')].find((a) => a.textContent!.trim() === words)
    if (!link) return false
    const r = link.getBoundingClientRect()
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && link.contains(top)
  }, shared.header.helpNow)
  if (!helpShown) found.push('"Get help now" is not in view on top')

  const covered = await page.evaluate(() => {
    const style = document.createElement('style')
    // Real elements only: the grain over the whole page is a pseudo-element of body, and
    // if it took the pointer it would hide everything under it from this test.
    style.textContent = '* { pointer-events: auto !important } *::before, *::after { pointer-events: none !important }'
    const out: string[] = []
    const label = (el: Element) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`
    // A see-through box, such as a stitched frame, hides nothing.
    const paints = (el: Element) => {
      const s = getComputedStyle(el)
      return el.matches('img, svg, svg *, canvas, video, input, textarea') || s.backgroundImage !== 'none' ||
        !/^rgba\(.*, 0\)$|^transparent$/.test(s.backgroundColor) ||
        [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const nodes: Text[] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.textContent!.trim()) nodes.push(node as Text)
    document.head.append(style)
    for (const node of nodes) {
      const parent = node.parentElement!
      // Decoration may be covered; hidden words and words for screen readers are not on screen.
      if (parent.closest('[aria-hidden="true"], script, style, noscript, .skip-link, .sr-only, option, [data-home="story"][data-story]')) continue
      if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      // Words for screen readers only, clipped to nothing.
      const own = parent.getBoundingClientRect()
      if (own.width <= 1 || own.height <= 1 || getComputedStyle(parent).clipPath === 'inset(50%)') continue
      parent.scrollIntoView({ block: 'center', behavior: 'instant' })
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const r of range.getClientRects()) {
        if (r.width < 6 || r.height < 6) continue
        for (const x of [r.left + 3, r.left + r.width / 2, r.right - 3]) {
          const hit = document.elementFromPoint(x, r.top + r.height / 2)
          if (!hit || parent.contains(hit) || hit.contains(parent) || !paints(hit)) continue
          // A label over its own control, and the pinned chat box, are meant.
          if (hit.closest('.site-header, .chat-dock')) continue
          out.push(`"${node.textContent!.trim().slice(0, 40)}" is under ${label(hit)}`)
        }
      }
    }
    style.remove()
    window.scrollTo(0, 0)
    return [...new Set(out)]
  })
  return [...found, ...covered]
}

/**
 * DESIGN.md 15.1: 44 by 44 px on touch screens, 24 everywhere, and "the space around small
 * ones counts": a small one passes if a square of that size on its middle reaches no other
 * control. Links inside a sentence are excepted (WCAG 2.5.8). Returns [failures, small but spaced].
 */
const targets = (page: Page, least: number) =>
  page.evaluate((min) => {
    const failed: string[] = []
    const spaced: string[] = []
    const all: { name: string; r: DOMRect; el: Element }[] = []
    for (const el of document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [role="slider"]')) {
      if (!el.checkVisibility({ visibilityProperty: true }) || el.closest('.skip-link, [aria-hidden="true"], [inert]')) continue
      if (el.classList.contains('skip-link')) continue
      // A checkbox or radio is pressed through its label.
      const label = el instanceof HTMLInputElement && /checkbox|radio/.test(el.type) ? el.labels?.[0] : null
      const r = (label ?? el).getBoundingClientRect()
      if (r.width < 2 || r.height < 2) continue
      const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' &&
        [...el.parentElement!.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim().length > 1)
      const words = (el.textContent || el.getAttribute('aria-label') || el.getAttribute('name') || '').trim().slice(0, 30)
      all.push({ name: inline ? '' : `${el.tagName.toLowerCase()} "${words}"`, r, el })
    }
    for (const { name, r, el } of all) {
      if (!name || (r.width >= min - 0.5 && r.height >= min - 0.5)) continue
      const w = Math.max(r.width, min)
      const h = Math.max(r.height, min)
      const x = r.x + r.width / 2 - w / 2
      const y = r.y + r.height / 2 - h / 2
      const crowded = all.some((o) => o.el !== el && !o.el.contains(el) && !el.contains(o.el) &&
        o.r.left < x + w - 0.5 && o.r.right > x + 0.5 && o.r.top < y + h - 0.5 && o.r.bottom > y + 0.5)
      const size = `${name} is ${Math.round(r.width)} x ${Math.round(r.height)}, under ${min}`
      if (crowded) failed.push(`${size}, and close to another control`)
      else spaced.push(size)
    }
    return [failed, spaced] as const
  }, least)

/** DESIGN.md 21, read from what the browser actually draws. */
const banned = (page: Page) =>
  page.evaluate(() => {
    const out = new Set<string>()
    const label = (el: Element) => `${el.tagName.toLowerCase()}.${(el.getAttribute('class') ?? '').trim().split(/\s+/).join('.')}`
    for (const el of document.querySelectorAll('body, body *')) {
      for (const pseudo of [null, '::before', '::after']) {
        const s = getComputedStyle(el, pseudo)
        if (pseudo && (s.content === 'none' || s.content === 'normal')) continue
        const what = label(el) + (pseudo ?? '')
        if (s.backdropFilter !== 'none') out.add(`glass: backdrop-filter on ${what}`)
        if (/(^| )blur\(/.test(s.filter)) out.add(`blur filter on ${what}`)
        if (s.getPropertyValue('background-clip').includes('text')) out.add(`gradient text on ${what}`)
        if (s.animationName !== 'none' && s.animationIterationCount.includes('infinite')) out.add(`endless animation on ${what}`)
        if (s.scrollSnapType !== 'none') out.add(`scroll snapping on ${what}`)
        // Gradients are allowed only where they copy paper, tape or a pin (materials and the ruled lines).
        if (s.backgroundImage.includes('gradient') && !el.closest('[class*="paper"], [class*="tape"], [class*="pin"], [class*="ticket"], [class*="stamp"], [class*="envelope"], [class*="cork"], [class*="label"], [class*="chat-sheet"], [class*="chat-page"], [class*="chat-log"], [class*="drawer"], [class*="menu"], [class*="polaroid"], [class*="note"], [class*="sheet"], [class*="rooms"], [class*="room"]'))
          out.add(`gradient on ${what}: ${s.backgroundImage.slice(0, 60)}`)
        // Large rounded corners: more than 8 px, unless a whole circle.
        const radius = parseFloat(s.borderTopLeftRadius)
        if (radius > 8 && !s.borderTopLeftRadius.includes('%')) out.add(`corner radius ${radius}px on ${what}`)
        // A glow is a blurred shadow in a light or saturated colour.
        for (const shadow of s.boxShadow.split(/,(?![^(]*\))/)) {
          const colour = shadow.match(/rgba?\(([^)]*)\)/)
          if (!colour) continue
          const [r, g, b, a = 1] = colour[1]!.split(',').map(Number) as [number, number, number, number?]
          const blur = parseFloat(shadow.replace(colour[0], '').trim().split(/\s+/)[2] ?? '0')
          if (blur > 6 && a > 0.1 && Math.max(r, g, b) > 90) out.add(`glow on ${what}: ${shadow.trim()}`)
        }
      }
    }
    const emoji = document.body.innerText.match(/(?![©®™])\p{Extended_Pictographic}/u)
    if (emoji) out.add(`emoji: ${emoji[0]}`)
    return [...out]
  })

/** Text that is not level. Crisis words, forms and reading text stay at 0 degrees (DESIGN.md 3, rule 3). */
const tilted = (page: Page) =>
  page.evaluate(() => {
    const out = new Set<string>()
    for (const el of document.querySelectorAll('main p, main li, main label, main input, main textarea, main h1, footer p, .crisis-card-region *')) {
      if (!el.checkVisibility() || el.closest('[aria-hidden="true"], [data-home], .handwritten, .footer-note') || !el.textContent!.trim()) continue
      let angle = 0
      for (let node: Element | null = el; node; node = node.parentElement) {
        const s = getComputedStyle(node)
        if (s.rotate !== 'none') angle += parseFloat(s.rotate)
        if (s.transform !== 'none') {
          const m = new DOMMatrix(s.transform)
          angle += (Math.atan2(m.b, m.a) * 180) / Math.PI
        }
      }
      // Cards may lean by 3 degrees and stamps are stamps (DESIGN.md 3, rule 4); calm pages may not.
      const limit = el.closest('main[data-quiet], form, .crisis-note') ? 0
        : el.closest('[class*="stamp"]') ? 14
        : el.closest('.paper-wrap, .workshops-cork, [data-state]') ? 3 : 0
      if (Math.abs(angle) > limit + 0.05) out.add(`"${el.textContent!.trim().slice(0, 40)}" is turned ${angle.toFixed(2)} degrees`)
    }
    return [...out]
  })

/**
 * DESIGN.md 3 (level 0: tools, help, policies carry no decoration), 13.2 (one primary
 * button in a section) and 22 "Five questions" (a deleting action looks different).
 */
const screenRules = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = []
    const shown = (all: NodeListOf<Element>) => [...all].filter((el) => el.checkVisibility({ visibilityProperty: true }))
    const quiet = document.querySelector('main[data-quiet]')
    if (quiet && !location.pathname.startsWith('/chat')) for (const el of shown(quiet.querySelectorAll('.tape, .doodle, .push-pin, .paper-clip, .coffee-ring, .polaroid, .sticky, .stamp')))
      out.push(`decoration on a calm page: ${el.getAttribute('class')}`)
    for (const area of document.querySelectorAll('main section, main form, main .tool-screen')) {
      const primary = shown(area.querySelectorAll('.btn-primary')).filter((el) => el.closest('section, form, .tool-screen') === area)
      if (primary.length > 1) out.push(`${primary.length} primary buttons in one section`)
    }
    for (const el of shown(document.querySelectorAll('button, a.btn'))) {
      if (/clear|delete/i.test(el.textContent!) && el.classList.contains('btn-primary')) out.push(`"${el.textContent}" looks like the main action`)
    }
    return out
  })

/** The choices in the order they are read and seen, to compare phone with wide screen. */
const choices = (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll('main a[href], main button, main input, main textarea, main summary')]
    .filter((el) => el.checkVisibility({ visibilityProperty: true }) && !el.closest('[aria-hidden="true"], [data-home="story"][data-story], .workshops-cork, .chat-actions'))
    .map((el) => {
      const r = el.getBoundingClientRect()
      return { words: (el.textContent || el.getAttribute('name') || el.tagName).trim().slice(0, 30), x: r.x, y: r.y + scrollY, w: r.width, h: r.height }
    }))

/** Top to bottom, then left to right: the order the eye meets them. */
const seenOrder = (all: Awaited<ReturnType<typeof choices>>) =>
  [...all].sort((a, b) => (Math.abs(a.y - b.y) < Math.min(a.h, b.h) / 2 ? a.x - b.x : a.y - b.y)).map((c) => c.words)

/** Tab from the top to the end: every control is reached, shows a ring, and is not hidden behind anything. */
async function keyboard(page: Page): Promise<string[]> {
  const out: string[] = []
  await page.evaluate(() => {
    window.scrollTo(0, 0)
    ;(document.activeElement as HTMLElement | null)?.blur()
    document.body.setAttribute('tabindex', '-1')
    document.body.focus()
    document.body.removeAttribute('tabindex')
    let n = 0
    for (const el of document.querySelectorAll<HTMLElement>('a[href], button, input, textarea, select, summary')) {
      if (el.matches(':disabled, [tabindex="-1"]') || el.closest('[inert], dialog:not([open]), details:not([open]) > :not(summary)')) continue
      if (!el.checkVisibility({ visibilityProperty: true })) continue
      // One stop for a group of radios.
      if (el instanceof HTMLInputElement && el.type === 'radio' && !el.checked && document.querySelector(`input[name="${el.name}"]:checked`)) continue
      el.dataset.wanted = String(n++)
    }
  })
  const reached = new Set<string>()
  for (let i = 0; i < 90; i++) {
    await page.keyboard.press('Tab')
    const stop = await page.evaluate(async () => {
      const el = document.activeElement as HTMLElement | null
      if (!el || el === document.body) return null
      await Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {})))
      const r = el.getBoundingClientRect()
      const name = `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}"`
      // The ring may be on the control or on what stands for it. The gliding pencil ring is an extra and does not count.
      const ringed = [el, el.parentElement, ...((el as HTMLInputElement).labels ?? [])].some((n) => ['', '::before'].some((pseudo) => {
        const s = getComputedStyle(n!, pseudo)
        return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0
      }))
      const x = Math.min(Math.max(r.x + r.width / 2, 0), innerWidth - 1)
      const y = Math.min(Math.max(r.y + r.height / 2, 0), innerHeight - 1)
      const top = document.elementFromPoint(x, y)
      const hidden = r.bottom <= 0 || r.top >= innerHeight ||
        (!!top && !el.contains(top) && !top.contains(el) && ![...((el as HTMLInputElement).labels ?? [])].some((l) => l.contains(top)) && !!top.closest('.site-header, .chat-dock'))
      return { id: el.dataset.wanted ?? name, name, ringed, hidden }
    })
    if (!stop) break
    if (reached.has(stop.id)) break
    reached.add(stop.id)
    if (!stop.ringed) out.push(`no focus ring: ${stop.name}`)
    if (stop.hidden) out.push(`focus hidden: ${stop.name}`)
  }
  const missed = await page.evaluate((got) => [...document.querySelectorAll<HTMLElement>('[data-wanted]')]
    .filter((el) => !got.includes(el.dataset.wanted!))
    .map((el) => `Tab never reaches ${el.tagName.toLowerCase()} "${el.textContent!.trim().slice(0, 30)}"`), [...reached])
  return [...out, ...missed]
}

/**
 * FAILS DESIGN.md 13.2 today: these have no hover or no pressed look. They are
 * the crisis links (999, 112, "More ways to get help", the helpline in the
 * one-line card). 13.2 does not say what a crisis link looks like when pressed,
 * and crisis information is never decorated, so a person decides (docs/LAUNCH-DETAILS.md).
 * Listed so that the test catches any new one.
 */
const KNOWN_WITHOUT_STATES = [/^a\.crisis-number/, /^a\.( \(footer\))?$/]

/** DESIGN.md 22 "Every control": hover and pressed look different from rest (13.2). */
async function controlStates(page: Page): Promise<string[]> {
  const out = new Set<string>()
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important }' }).catch(() => {})
  // A chosen button already shows its chosen look.
  const controls = page.locator('a[href]:visible, button:visible:not(:disabled):not([aria-pressed="true"]), summary:visible')
  const seen = new Set<string>()
  const look = (i: number) =>
    controls.nth(i).evaluate((el) => {
      const parts = [el, el.firstElementChild, el.parentElement]
      return parts.flatMap((n) => n ? [null, '::before', '::after'].map((p) => {
        const s = getComputedStyle(n, p)
        return [s.backgroundColor, s.backgroundImage, s.color, s.boxShadow, s.translate, s.transform, s.textDecorationThickness, s.textDecorationColor, s.textDecorationLine, s.outlineStyle, s.borderColor, s.borderWidth, s.filter, s.opacity, s.width].join('|')
      }) : []).join('/')
    })
  for (let i = 0; i < (await controls.count()); i++) {
    const kind = await controls.nth(i).evaluate((el) => `${el.tagName.toLowerCase()}.${el.className}${el.closest('header') ? ' (header)' : el.closest('footer') ? ' (footer)' : ''}`)
    if (seen.has(kind) || kind.includes('skip-link')) continue
    seen.add(kind)
    await controls.nth(i).scrollIntoViewIfNeeded()
    await page.mouse.move(0, 0)
    const rest = await look(i)
    const box = await controls.nth(i).boundingBox()
    if (!box) continue
    const x = box.x + Math.min(box.width / 2, 40)
    const y = box.y + box.height / 2
    // Out of reach where it is (a story sheet behind another): nothing to judge.
    if (!(await controls.nth(i).evaluate((el, at) => el.contains(document.elementFromPoint(at.x, at.y)), { x, y }))) continue
    await page.mouse.move(x, y)
    const hover = await look(i)
    await page.mouse.down()
    const pressed = await look(i)
    // Let go away from it, so that nothing is chosen or followed.
    await page.mouse.move(0, 0)
    await page.mouse.up()
    if (KNOWN_WITHOUT_STATES.some((known) => known.test(kind))) continue
    if (hover === rest) out.add(`no hover change: ${kind}`)
    if (pressed === rest) out.add(`no pressed change: ${kind}`)
  }
  return [...out]
}

const axe = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `axe ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)

/** Nothing stored but the two things a visitor chooses or the intro notes (DESIGN.md 16). */
const stored = (page: Page) =>
  page.evaluate(async () => [
    ...Object.keys(localStorage).map((k) => `localStorage ${k}`),
    ...Object.keys(sessionStorage).filter((k) => k !== 'intro-seen').map((k) => `sessionStorage ${k}`),
    ...(document.cookie ? [`cookie ${document.cookie}`] : []),
    ...(await indexedDB.databases()).map((d) => `indexedDB ${d.name}`),
  ])

/** With reduced motion on, nothing is left moving. */
const moving = (page: Page) =>
  page.evaluate(() => document.getAnimations()
    .filter((a) => a.playState === 'running' && Number(a.effect?.getComputedTiming().activeDuration) > 1)
    .map((a) => `still moving: ${(a.effect as KeyframeEffect).target?.getAttribute('class')}`))

export function checkStates(states: State[]) {
  for (const state of states) {
    test.describe(state.name, () => {
      test.use({ contextOptions: { reducedMotion: state.motion ? 'no-preference' : 'reduce' } })

      test('fits at five sizes and 200% text, with help in view and nothing over words', async ({ page }) => {
        test.slow()
        const problems: string[] = []
        await page.setViewportSize(sizes[0]!)
        await state.open(page)
        for (const size of sizes) {
          await page.setViewportSize(size)
          await settle(page)
          problems.push(...(await layout(page)).map((p) => `${size.width}: ${p}`))
        }
        for (const width of [320, 1440]) {
          await page.setViewportSize({ width, height: 800 })
          await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
          await settle(page)
          problems.push(...(await layout(page)).map((p) => `${width} at 200%: ${p}`))
        }
        expect(problems).toEqual([])
      })

      test('passes the ban list, accessibility, keyboard, storage and stillness checks', async ({ page, isMobile }) => {
        test.slow()
        await state.open(page)
        const problems: string[] = []
        const [close, spaced] = await targets(page, isMobile ? 44 : 24)
        problems.push(...close)
        for (const one of spaced) test.info().annotations.push({ type: 'small but spaced', description: one })
        if (spaced.length) console.log(`small but spaced, ${state.name}: ${spaced.join('; ')}`)
        problems.push(...(await banned(page)))
        problems.push(...(await screenRules(page)))
        problems.push(...(await axe(page)))
        problems.push(...(await stored(page)))
        if (!state.motion) {
          problems.push(...(await moving(page)))
          problems.push(...(await tilted(page)))
        }
        if (!isMobile) problems.push(...(await keyboard(page)))
        expect(problems).toEqual([])
      })

      test('a phone keeps the same order of choices as a wide screen', async ({ page, isMobile }) => {
        test.skip(isMobile, 'sizes are set here')
        await page.setViewportSize({ width: 1440, height: 900 })
        await state.open(page)
        const wide = await choices(page)
        await page.setViewportSize({ width: 375, height: 667 })
        await settle(page)
        const phone = await choices(page)
        // Chat's Save and Clear sit above the first message on phones (PAGE-LAYOUTS.md 4), so they are left out.
        // The same things, in the same reading order; and on a phone, seen in that order.
        expect(phone.map((c) => c.words)).toEqual(wide.map((c) => c.words))
        expect(seenOrder(phone)).toEqual(phone.map((c) => c.words))
      })

      test('every control answers to the pointer', async ({ page, isMobile }) => {
        test.skip(isMobile, 'a touch screen has no hover')
        test.slow()
        await state.open(page)
        expect(await controlStates(page)).toEqual([])
      })
    })
  }
}
