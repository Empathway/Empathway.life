'use client'

/**
 * Talk it through (DESIGN.md 12.2, PAGE-LAYOUTS.md 4). Everything happens in this
 * page: no request, no storage, nothing logged, nothing in the address. The
 * conversation is React state and is gone when the page is closed or reloaded.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLeaveWarning } from '@/app/reset/write/useLeaveWarning'
import { Doodle } from '@/components/paper/Doodle'
import { Tape } from '@/components/paper/Tape'
import { CrisisCard } from '@/components/safety/CrisisCard'
import { Button } from '@/components/ui/Button'
import how from '@/content/chat/how-this-works.json'
import words from '@/content/chat-page.json'
import { pages, shared, type PagePath } from '@/content/copy'
import { MAX_CHARACTERS, newConversation, take, type Turn } from '@/lib/chat/conversation'
import { createHelper } from '@/lib/chat/helper'
import { crisisCard, initialSafetyState, type SafetyData } from '@/lib/chat/safety'
import { seededIndex } from '@/lib/seededTilt'

type Message = { key: number; from: 'you'; text: string } | ({ key: number; from: 'helper' } & Turn)

const OPENING: Message = {
  key: 0,
  from: 'helper',
  lines: [{ id: 'opening', text: words.opening }],
  tool: null,
  resetLink: false,
  helpLink: false,
}

/** The count shows for the last 200 characters. */
const COUNT_FROM = MAX_CHARACTERS - 200

const toolName = (tool: string) => pages[`/reset/${tool}` as PagePath].h1
const linksOf = (turn: Turn) => [
  ...(turn.tool ? [{ href: `/reset/${turn.tool}`, name: toolName(turn.tool) }] : []),
  ...(turn.resetLink ? [{ href: '/reset', name: shared.names.reset }] : []),
  ...(turn.helpLink ? [{ href: '/help', name: shared.header.helpNow }] : []),
]

const reducedMotion = () => document.documentElement.dataset.motion === 'reduce'

/** The part of the screen that can be seen: smaller than the page while a phone keyboard is open. */
function visibleArea() {
  const view = window.visualViewport
  const layout = document.documentElement.clientHeight
  // Zoomed in with two fingers is not a keyboard.
  if (!view || Math.abs(view.scale - 1) > 0.01) return { top: 0, height: layout, below: 0 }
  return { top: view.offsetTop, height: view.height, below: Math.max(0, layout - view.height - view.offsetTop) }
}

export function ChatRoom({ lists, listsReady }: { lists: SafetyData; listsReady: boolean }) {
  const helper = useMemo(() => createHelper(lists), [lists])
  const fresh = useCallback(() => newConversation(initialSafetyState({ alwaysShow: !listsReady })), [listsReady])

  const conversation = useRef(fresh())
  const [safety, setSafety] = useState(conversation.current.safety)
  const [messages, setMessages] = useState<Message[]>([OPENING])
  const [waiting, setWaiting] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [cleared, setCleared] = useState(false)
  const [asking, setAsking] = useState(false)
  const [length, setLength] = useState(0)
  const [hasDraft, setHasDraft] = useState(false)
  const [newBelow, setNewBelow] = useState(false)
  const [phone, setPhone] = useState(false)

  const box = useRef<HTMLTextAreaElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const clearButton = useRef<HTMLButtonElement>(null)
  const keepButton = useRef<HTMLButtonElement>(null)
  const pending = useRef<{ timer: number; message: Message } | null>(null)
  const follow = useRef<'no' | 'yes'>('no')
  const nextKey = useRef(1)

  useLeaveWarning(hasDraft)

  const card = crisisCard(safety)
  const reached = safety.wording !== null

  /**
   * How far the end of the conversation is below the last place it can be seen:
   * the top of the box where that is pinned, the bottom of the screen where not.
   */
  const below = useCallback(() => {
    const { top, height } = visibleArea()
    const covered = dock.current?.dataset.pinned === 'yes' ? dock.current.offsetHeight : 0
    return (end.current?.getBoundingClientRect().top ?? 0) - (top + height - covered)
  }, [])

  /** Whether the end of the conversation can be seen: then new words may scroll into view. */
  const atEnd = useCallback(() => below() <= 48, [below])

  /** Brings the end of the conversation into view, and the card and box with it. */
  const toEnd = useCallback(() => {
    const { top, height } = visibleArea()
    const bottom = dock.current!
    const over = bottom.dataset.pinned === 'yes' ? below() : bottom.getBoundingClientRect().bottom - (top + height)
    if (over > 0) window.scrollBy({ top: over, behavior: 'instant' })
    setNewBelow(false)
  }, [below])

  /** Tells the style sheet what can be seen, and whether the lowest part may be pinned there. */
  const place = useCallback(() => {
    const root = document.documentElement
    const { top, height, below: under } = visibleArea()
    root.style.setProperty('--chat-top', `${top}px`)
    root.style.setProperty('--chat-below', `${under}px`)
    root.style.setProperty('--chat-visible', `${height}px`)
    const bottom = dock.current
    if (!bottom) return
    // A tall card or large text must not be pinned over most of the screen.
    const header = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 0
    const pinned = bottom.offsetHeight <= (height - header) * 0.55
    bottom.dataset.pinned = pinned ? 'yes' : 'no'
    root.style.setProperty('--chat-dock', `${pinned ? bottom.offsetHeight : 0}px`)
  }, [])

  /** While typing: the whole box below the header and above the keyboard. */
  const keepBoxInSight = useCallback(() => {
    // After the browser's own scrolling.
    requestAnimationFrame(() => {
      const el = box.current
      if (!el || document.activeElement !== el) return
      const { top, height } = visibleArea()
      const header = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 0
      const under = el.closest('.chat-row')!.getBoundingClientRect().bottom + 8 - (top + height)
      if (under > 0) window.scrollBy({ top: under, behavior: 'instant' })
      const over = top + header + 8 - el.getBoundingClientRect().top
      if (over > 0) window.scrollBy({ top: -over, behavior: 'instant' })
    })
  }, [])

  const fit = useCallback(() => {
    const el = box.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
  }, [])

  // The phone keyboard: keep the box above it, and Get help now in sight.
  useEffect(() => {
    const root = document.documentElement
    const keyboard = () => {
      place()
      keepBoxInSight()
    }
    const view = window.visualViewport
    const sizes = new ResizeObserver(keyboard)
    sizes.observe(dock.current!)
    view?.addEventListener('resize', keyboard)
    view?.addEventListener('scroll', place)
    window.addEventListener('resize', keyboard)
    const narrow = matchMedia('(max-width: 520px)')
    const width = () => setPhone(narrow.matches)
    narrow.addEventListener('change', width)
    width()
    keyboard()
    // Words typed before the page was ready.
    setLength(box.current!.value.length)
    setHasDraft(box.current!.value.trim() !== '')
    fit()
    return () => {
      sizes.disconnect()
      view?.removeEventListener('resize', keyboard)
      view?.removeEventListener('scroll', place)
      window.removeEventListener('resize', keyboard)
      narrow.removeEventListener('change', width)
      for (const name of ['--chat-top', '--chat-below', '--chat-visible', '--chat-dock']) root.style.removeProperty(name)
      window.clearTimeout(pending.current?.timer)
    }
  }, [fit, keepBoxInSight, place])

  useLayoutEffect(() => {
    // Before measuring: the card may just have grown or shrunk.
    place()
    if (follow.current === 'yes') toEnd()
    follow.current = 'no'
    keepBoxInSight()
  }, [messages, waiting, safety, notice, failed, place, toEnd, keepBoxInSight])

  const flush = useCallback(() => {
    const held = pending.current
    if (!held) return
    pending.current = null
    window.clearTimeout(held.timer)
    setWaiting(false)
    setMessages((now) => [...now, held.message])
    // Scrolled up meanwhile: the page stays put and says there is a reply.
    if (atEnd()) follow.current = 'yes'
    else setNewBelow(true)
  }, [atEnd])

  /** True if the message was sent. */
  function send(text: string): boolean {
    setCleared(false)
    setFailed(false)
    if (!text.trim()) {
      setNotice(words.empty)
      return false
    }
    let result: ReturnType<typeof take>
    try {
      // The safety check is the first thing take() does.
      result = take(helper, conversation.current, text)
    } catch {
      // Nothing is logged: the error could carry the visitor's words.
      setNotice(null)
      setFailed(true)
      follow.current = 'yes'
      return false
    }
    // A long message that may be about risk is never turned away.
    if (text.length > MAX_CHARACTERS && result.level !== 2) {
      setNotice(words.tooLong)
      return false
    }
    flush()
    conversation.current = result.conversation
    setSafety(result.conversation.safety)
    setNotice(null)

    const mine: Message = { key: nextKey.current++, from: 'you', text }
    const { turn } = result
    const reply: Message | null =
      turn.lines.length || turn.tool || turn.resetLink || turn.helpLink ? { key: nextKey.current++, from: 'helper', ...turn } : null
    const atOnce = result.level === 2 || reducedMotion()
    setMessages((now) => [...now, mine, ...(reply && atOnce ? [reply] : [])])
    // The visitor's own words, and the card, are brought into view at once.
    follow.current = 'yes'
    if (reply && !atOnce) {
      setWaiting(true)
      pending.current = {
        message: reply,
        // 0.6 to 1.2 seconds.
        timer: window.setTimeout(flush, 600 + seededIndex(`reply-${result.conversation.sent}`, 7) * 100),
      }
    }
    return true
  }

  function sendBox() {
    const el = box.current!
    if (send(el.value)) {
      el.value = ''
      setLength(0)
      setHasDraft(false)
      fit()
    }
    el.focus({ preventScroll: true })
  }

  function clear() {
    window.clearTimeout(pending.current?.timer)
    pending.current = null
    conversation.current = fresh()
    setSafety(conversation.current.safety)
    setMessages([OPENING])
    setWaiting(false)
    setNotice(null)
    setFailed(false)
    setNewBelow(false)
    box.current!.value = ''
    setLength(0)
    setHasDraft(false)
    fit()
    setAsking(false)
    setCleared(true)
  }

  function save() {
    const held = pending.current?.message
    const text = [...messages, ...(held ? [held] : [])]
      .filter((message) => message.from === 'you' || message.lines.length > 0)
      .map((message) =>
        message.from === 'you'
          ? `${words.youWrote}:\n${message.text}`
          : `${words.replied}:\n${message.lines.map((line) => line.text).join('\n')}`,
      )
      .join('\n\n')
    const url = URL.createObjectURL(new Blob([`${text}\n`], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    // A plain name: the file list should not say where it came from.
    link.download = 'note.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  // Focus goes to the safe answer on opening, and back to where it came from on closing.
  const asked = useRef(false)
  useEffect(() => {
    if (asking) keepButton.current?.focus()
    else if (asked.current) clearButton.current?.focus()
    asked.current = asking
  }, [asking])

  const actions = (
    <div className="chat-actions">
      {asking ? (
        <div
          role="group"
          aria-label={words.clearQuestion}
          className="chat-ask"
          onKeyDown={(event) => {
            if (event.key === 'Escape') setAsking(false)
          }}
        >
          <p>{words.clearQuestion}</p>
          <Button kind="secondary" onClick={clear}>
            {words.clearIt}
          </Button>
          <Button kind="secondary" ref={keepButton} onClick={() => setAsking(false)}>
            {words.keepIt}
          </Button>
        </div>
      ) : (
        <>
          <Button kind="text" onClick={save}>
            {words.save}
          </Button>
          <Button kind="text" ref={clearButton} onClick={() => setAsking(true)}>
            {words.clear}
          </Button>
        </>
      )}
    </div>
  )

  const slips = messages.length === 1 ? words.openingSlips : words.replySlips

  return (
    <div
      className="chat-sheet"
      // Tabbing must never land on something hidden behind the pinned box.
      onFocus={(event) => {
        const target = event.target as HTMLElement
        const bottom = dock.current!
        if (bottom.dataset.pinned !== 'yes' || bottom.contains(target) || !target.matches(':focus-visible')) return
        const over = target.getBoundingClientRect().bottom + 16 - bottom.getBoundingClientRect().top
        if (over > 0) window.scrollBy({ top: over, behavior: 'instant' })
      }}
    >
      <Tape kind="stripe" position="top" />
      <header className="chat-head">
        <h1>{pages['/chat'].h1}</h1>
        <p>{words.intro}</p>
        <details className="chat-how">
          <summary>{words.howLink}</summary>
          {how.replies.map((part) => (
            <p key={part.id}>
              <strong>{part.lead}</strong> {part.text}
            </p>
          ))}
        </details>
      </header>

      {phone && actions}

      <div className="chat-log" role="log" aria-live="polite" aria-label={pages['/chat'].h1}>
        {messages.map((message) => (
          <div key={message.key} className={`chat-message chat-${message.from}`}>
            <span className="sr-only">{message.from === 'you' ? words.youWrote : words.replied}: </span>
            {message.from === 'you' ? (
              <p dir="auto">{message.text}</p>
            ) : (
              <>
                {message.lines.map((line) => (
                  <p key={line.id} data-reply={line.id}>
                    {line.text}
                  </p>
                ))}
                {linksOf(message).length > 0 && (
                  <p className="chat-links">
                    {linksOf(message).map((link) => (
                      <a key={link.href} href={link.href}>
                        {link.name}
                      </a>
                    ))}
                  </p>
                )}
              </>
            )}
          </div>
        ))}
        {waiting && (
          <div className="chat-scribble" aria-hidden="true">
            <Doodle name="scribble" size={48} />
          </div>
        )}
      </div>

      <StatusRegion text={cleared ? words.cleared : null} />

      {newBelow && (
        <Button kind="secondary" className="chat-new" onClick={toEnd}>
          {words.newReply} <span aria-hidden="true">↓</span>
        </Button>
      )}

      <div className="chat-needs-js">
        {!reached && (
          <ul className="chat-slips">
            {slips.map((slip, i) => (
              <li key={slip}>
                <button
                  type="button"
                  className={`slip slip-${i % 3}`}
                  onClick={(event) => {
                    const button = event.currentTarget
                    if (!send(slip)) return
                    // If this slip is about to go, focus must not be lost. On a phone,
                    // focusing the box would open the keyboard, so the log gets it.
                    if (!words.replySlips.includes(slip)) {
                      const touch = matchMedia('(pointer: coarse)').matches
                      const target = touch ? button.closest('.chat-sheet')!.querySelector<HTMLElement>('.chat-log')! : box.current!
                      target.tabIndex = touch ? -1 : 0
                      target.focus({ preventScroll: true })
                    }
                  }}
                >
                  <span aria-hidden="true" className="slip-paper" />
                  <span className="slip-word">{slip}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div ref={end} />

      {/* The card and the box stay together, so the card is always directly above it. */}
      <div className="chat-dock" ref={dock}>
        <CrisisCard card={card} softerSentence={lists.softerSentence} />
        {/* No <form>: without JavaScript a form would put the words in a request. */}
        <div className="chat-write chat-needs-js">
          <label htmlFor="chat-box">{words.boxLabel}</label>
          <div className="chat-row">
            <textarea
              id="chat-box"
              name="message"
              ref={box}
              className="field-input"
              rows={1}
              dir="auto"
              enterKeyHint="enter"
              aria-describedby="chat-hint chat-count chat-notice"
              // Nothing may send these words anywhere: some spell checkers and
              // form helpers do, so they are asked to stay away.
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              data-gramm="false"
              data-1p-ignore=""
              data-lpignore="true"
              onChange={(event) => {
                setLength(event.target.value.length)
                setHasDraft(event.target.value.trim() !== '')
                setNotice(null)
                fit()
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  sendBox()
                }
              }}
            />
            {/* Never greyed out. Quieter while the card shows, so help stands out. */}
            <Button kind={card ? 'secondary' : 'primary'} onClick={sendBox}>
              {words.send}
            </Button>
          </div>
          <p id="chat-count" className="chat-count">
            {length >= COUNT_FROM ? `${length.toLocaleString('en-IE')} / ${MAX_CHARACTERS.toLocaleString('en-IE')}` : ''}
          </p>
          <div id="chat-notice" role="status" className="chat-notice">
            {notice && <p>{notice}</p>}
            {failed && (
              <p>
                {words.error}{' '}
                <button type="button" className="chat-retry" onClick={sendBox}>
                  {words.tryAgain}
                </button>{' '}
                <a href="/help">{shared.header.helpNow}</a>
              </p>
            )}
          </div>
          <p id="chat-hint" className="chat-hint">
            {words.sendHint}
          </p>
          <p className="chat-memory">{words.memory}</p>
        </div>
      </div>

      {!phone && <div className="chat-needs-js">{actions}</div>}
    </div>
  )
}

/** Mounted all the time: a live region added with its words may not be read. */
function StatusRegion({ text }: { text: string | null }) {
  return (
    <div role="status" className="chat-status">
      {text && <p>{text}</p>}
    </div>
  )
}
