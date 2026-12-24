'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { PaperSlip } from '@/components/paper/PaperSlip'
import { StickyNote } from '@/components/paper/StickyNote'
import { shared } from '@/content/copy'
import { seededIndex, seededTilt } from '@/lib/seededTilt'
import { words, type Link, type Mood } from './content'

const never = () => () => {}

/**
 * The slips. In the HTML they are plain links to the matching tool, which is all
 * a visitor without JavaScript needs. Once the script runs they become buttons
 * that show one small answer. The choice lives in this component's memory only:
 * it is never stored, sent, logged or written to the address bar.
 */
export function MoodCheck({ moods, labelledBy }: { moods: Mood[]; labelledBy: string }) {
  const scripted = useSyncExternalStore(never, () => true, () => false)
  const [chosen, setChosen] = useState<string | null>(null)
  const answer = useRef<HTMLDivElement>(null)
  const mood = moods.find((item) => item.id === chosen)

  // On a small screen the answer can be below the fold. Focus stays on the slip.
  useEffect(() => {
    if (chosen) answer.current?.scrollIntoView({ block: 'nearest' })
  }, [chosen])

  // Plain <a>, never next/link: prefetching an answer's link would tell the
  // server which mood was picked before the visitor had chosen to go anywhere.
  const link = (to: Link) => (
    <a href={to.href}>
      {to.label} <span aria-hidden="true">→</span>
    </a>
  )
  const unsafe = (
    <p className="mood-unsafe">
      {words.mood.unsafe} <a href="/help">{shared.header.helpNow}</a>
    </p>
  )

  return (
    <>
      <ul className="mood-slips" aria-labelledby={labelledBy}>
        {moods.map((item) => {
          const id = `mood-${item.id}`
          return (
            <li key={item.id} data-mood={item.id}>
              {scripted ? (
                <PaperSlip id={id} pressed={chosen === item.id} onToggle={(pressed) => setChosen(pressed ? item.id : null)}>
                  {item.word}
                </PaperSlip>
              ) : (
                <a id={id} className={`slip slip-${seededIndex(id, 3)}`} style={{ '--tilt': `${seededTilt(id, 2.5)}deg` } as CSSProperties} href={item.link.href}>
                  <span aria-hidden="true" className="slip-paper" />
                  <span className="slip-word">{item.word}</span>
                </a>
              )}
            </li>
          )
        })}
      </ul>
      {/* Always in the page, so that screen readers announce what appears in it. */}
      <div className="mood-reply" role="status" data-home="mood-reply" ref={answer}>
        {mood && (
          <div key={mood.id} className="mood-answer">
            <StickyNote id="mood-answer">
              <p>{mood.answer}</p>
              <p className="mood-links">
                {link(mood.link)}
                {mood.also && link(mood.also)}
              </p>
            </StickyNote>
            {unsafe}
          </div>
        )}
      </div>
      {!scripted && unsafe}
    </>
  )
}
