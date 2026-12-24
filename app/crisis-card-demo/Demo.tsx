'use client'

import { useMemo, useRef, useState } from 'react'
import { CrisisCard } from '@/components/safety/CrisisCard'
import { shared } from '@/content/copy'
import { createSafetyCheck, crisisCard, initialSafetyState, nextSafetyState, type SafetyData } from '@/lib/chat/safety'

/** Made-up words only. The real lists are the reviewer's, in content/chat/safety.json. */
const DEMO_LISTS: SafetyData = {
  language: 'en',
  approvedBy: null,
  approvedOn: null,
  softerSentence: null,
  level2: ['test-level-2'],
  level2AboutSomeoneElse: ['test-someone-else'],
  level1: ['test-level-1'],
  expansions: {},
  spellingVariants: {},
}

export function Demo() {
  const check = useMemo(() => createSafetyCheck(DEMO_LISTS), [])
  const [state, setState] = useState(() => initialSafetyState())
  const [level, setLevel] = useState<number | null>(null)
  const box = useRef<HTMLTextAreaElement>(null)

  function send() {
    const result = check(box.current!.value)
    setState((current) => nextSafetyState(current, result))
    setLevel(result.level)
    box.current!.value = ''
    box.current!.focus()
  }

  const card = crisisCard(state)
  return (
    <>
      <p>
        Type made-up words: <code>test-level-2</code>, <code>not test-level-2</code>, <code>test-someone-else</code>,{' '}
        <code>test-level-1</code>, or anything else. Ctrl or Cmd + Enter sends.
      </p>
      <p role="status">{level === null ? 'Nothing sent yet.' : `Last message: level ${level}.`}</p>
      {card?.wording === 'softer' && (
        <p>Softer wording: [to be written by the reviewer]. Until then the card keeps its usual sentence.</p>
      )}
      {card && <p>{shared.crisis.reply}</p>}
      <CrisisCard card={card} />
      {/* No <form>: without JavaScript a form would put the words in a request. */}
      <label htmlFor="demo-message">What&apos;s on your mind?</label>
      <textarea
        id="demo-message"
        ref={box}
        className="demo-box"
        rows={2}
        autoComplete="off"
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault()
            send()
          }
        }}
      />
      <button type="button" className="help-button help-button-2" onClick={send}>
        Send
      </button>
    </>
  )
}
