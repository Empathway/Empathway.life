'use client'

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { PushPin } from '@/components/paper/Details'
import { Button } from '@/components/ui/Button'
import { reducedMotionNow } from '@/lib/useReducedMotion'
import { isListed, orderFor, readUrl, TOPICS, writeUrl, type Topic } from '@/lib/workshops/board'
import type { Card } from '@/lib/workshops/card'
import { seededTilt } from '@/lib/seededTilt'
import { Booking, Details, EmptyAction, Notes, Stamp, When } from './Parts'
import { useNow } from './useNow'
import { words } from './words'

/** The URL holds the filter and the open card. Nothing else does. */
const CHANGED = 'workshops:url'
const subscribe = (notify: () => void) => {
  addEventListener('popstate', notify)
  addEventListener(CHANGED, notify)
  return () => {
    removeEventListener('popstate', notify)
    removeEventListener(CHANGED, notify)
  }
}
const changed = () => dispatchEvent(new Event(CHANGED))
/** Marks a history entry we made, so Close can go back to the one before it. */
const OURS = 'workshopOpen'

const REORDER_AFTER_MS = 250

export function Board({ cards, builtAt, base }: { cards: Card[]; builtAt: number; base: string }) {
  const search = useSyncExternalStore(subscribe, () => location.search, () => '')
  const { topic, open: wanted } = readUrl(search)
  const now = useNow(builtAt)
  const listed = useMemo(() => cards.filter((card) => isListed(card, now)), [cards, now])
  const open = listed.some((card) => card.slug === wanted) ? wanted : null
  // The open card is never faded, even if an old link names another topic.
  const matches = (card: Card) => !topic || card.topic === topic || card.slug === open
  const count = listed.filter((card) => !topic || card.topic === topic).length

  // Cards fade first, then the matching ones move to the front.
  const [movedFor, setMovedFor] = useState<Topic | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => setMovedFor(topic), reducedMotionNow() ? 0 : REORDER_AFTER_MS)
    return () => clearTimeout(timer)
  }, [topic])
  const ordered = orderFor(listed, movedFor)

  // Focus follows what the visitor does, Back and Forward included. A link that
  // arrives with a card already open moves nothing.
  const wasOpen = useRef<string | null | undefined>(undefined)
  useEffect(() => {
    if (wasOpen.current === undefined) {
      wasOpen.current = readUrl(location.search).open
      if (wasOpen.current) document.getElementById(`card-${wasOpen.current}`)?.scrollIntoView({ block: 'nearest' })
      return
    }
    const before = wasOpen.current
    wasOpen.current = open
    if (before === open) return
    if (open) document.getElementById(`title-${open}`)?.focus()
    else if (before) document.getElementById(`toggle-${before}`)?.focus()
  }, [open])

  const show = useCallback(
    (slug: string) => {
      const url = writeUrl(base, { topic, open: slug })
      // Going from one open card to another keeps one step for Back.
      if (open) history.replaceState(history.state?.[OURS] ? { [OURS]: true } : null, '', url)
      else history.pushState({ [OURS]: true }, '', url)
      changed()
    },
    [base, topic, open],
  )

  const close = () => {
    if (history.state?.[OURS]) return history.back()
    history.replaceState(null, '', writeUrl(base, { topic, open: null }))
    changed()
  }

  const filter = (next: Topic | null) => {
    if (next === topic && !open) return
    history.pushState(null, '', writeUrl(base, { topic: next, open: null }))
    changed()
  }

  if (listed.length === 0) return <EmptyCork />

  const inSentence = words.topics.find((t) => t.id === topic)?.inSentence
  return (
    <>
      <noscript>
        {/* The filters need JavaScript. Without it every workshop shows. */}
        <style>{'.workshops-filters,.workshops-count{display:none}'}</style>
      </noscript>
      <div className="workshops-filters" role="group" aria-label={words.filtersLabel}>
        {[null, ...TOPICS].map((id, i) => (
          <button key={id ?? 'all'} type="button" className={`workshops-tab workshops-tab-${i % 4}`} aria-pressed={topic === id} onClick={() => filter(id)}>
            {id ? words.topics.find((t) => t.id === id)!.label : words.all}
          </button>
        ))}
      </div>
      <div className="workshops-count">
        <p role="status">
          {count === 0 ? words.noneInTopic.text.replace('{topic}', inSentence ?? '') : (count === 1 ? words.countOne : words.countMany).replace('{count}', String(count))}
        </p>
        {count === 0 && (
          <Button kind="text" onClick={() => filter(null)}>
            {words.noneInTopic.action}
          </Button>
        )}
      </div>
      <div className="workshops-cork">
        <ul className="workshops-cards">
          {ordered.map((card) => {
            const isOpen = card.slug === open
            const href = `${base}/${card.slug}`
            return (
              <li key={card.slug} id={`card-${card.slug}`} className={`workshops-place${isOpen ? ' is-open' : ''}${matches(card) ? '' : ' is-faded'}`} inert={!matches(card)}>
                <article className="index-card workshops-card" aria-labelledby={`title-${card.slug}`} style={{ '--tilt': `${seededTilt(card.slug, 1.6)}deg` } as CSSProperties}>
                  <PushPin />
                  <h2 id={`title-${card.slug}`} className="index-title" tabIndex={-1}>
                    {card.title}
                  </h2>
                  <div className="index-body workshops-body">
                    <Notes card={card} now={now} />
                    <When card={card} />
                    <p className="workshops-summary">{card.summary}</p>
                    <div id={`more-${card.slug}`} hidden={!isOpen}>
                      <Details card={card} />
                    </div>
                  </div>
                  {isOpen && (
                    <div className="workshops-actions">
                      <Booking card={card} now={now} />
                      <a className="workshops-link" href={href}>
                        {words.link}
                      </a>
                    </div>
                  )}
                  <div className="workshops-foot">
                    <Toggle slug={card.slug} href={href} title={card.title} open={isOpen} onShow={() => show(card.slug)} onClose={close} />
                    <Stamp card={card} now={now} />
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}

/**
 * A link to the workshop's own page until JavaScript is there, then a button that
 * opens the card where it is. A new-tab click on the link still works.
 */
function Toggle({ slug, href, title, open, onShow, onClose }: { slug: string; href: string; title: string; open: boolean; onShow: () => void; onClose: () => void }) {
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  // The name starts with the words on screen, and says which workshop.
  const label = `${open ? words.close : words.see}: ${title}`
  if (!ready) {
    return (
      <a
        id={`toggle-${slug}`}
        className="btn btn-text"
        href={href}
        aria-label={label}
      >
        {words.see}
      </a>
    )
  }
  return (
    <button id={`toggle-${slug}`} type="button" className="btn btn-text" aria-expanded={open} aria-controls={`more-${slug}`} aria-label={label} onClick={open ? onClose : onShow}>
      {open ? words.close : words.see}
    </button>
  )
}

export function EmptyCork() {
  return (
    <div className="workshops-cork">
      <div className="index-card workshops-lone">
        <PushPin />
        <h2 className="index-title">{words.none.heading}</h2>
        <p>{words.none.text}</p>
        <EmptyAction />
      </div>
    </div>
  )
}
