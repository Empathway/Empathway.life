'use client'

import { useEffect, useRef, useState } from 'react'
import { ToolFrame, type ToolControls } from '@/components/reset/ToolFrame'
import { toolName } from '@/components/reset/tools'
import { Button } from '@/components/ui/Button'
import words from '@/content/reset/ground.json'
import './ground.css'

export function GroundTool() {
  return (
    <ToolFrame tool="ground" end={words.end}>
      {(controls) => <Ground {...controls} />}
    </ToolFrame>
  )
}

/** 5-4-3-2-1, one card at a time. No timer, nothing to type, nothing kept. */
function Ground({ finish, stop }: ToolControls) {
  const [index, setIndex] = useState(0)
  const [swapped, setSwapped] = useState<boolean[]>(() => words.cards.map(() => false))
  const [found, setFound] = useState<boolean[][]>(() => words.cards.map((card) => Array(card.count).fill(false)))
  const headings = useRef<(HTMLHeadingElement | null)[]>([])
  const moved = useRef(false)

  // Focus goes to each new card's heading, but never on arrival. Without
  // scrolling, so that the buttons stay under the finger.
  useEffect(() => {
    if (moved.current) headings.current[index]?.focus({ preventScroll: true })
  }, [index])

  const go = (to: number) => {
    moved.current = true
    if (to >= words.cards.length) finish()
    else setIndex(to)
  }

  return (
    <div className="ground">
      <p className="ground-step">
        {toolName('ground')} · {index + 1} {words.of} {words.cards.length}
      </p>

      {/* Every card, both ways, sits in the same cell. The tallest sets the height,
          so the buttons below are in the same place on every card at any text size. */}
      <div className="ground-cards">
        {words.cards.map((card, i) => (
          <div key={card.thing} className="ground-card" data-shown={i === index}>
            <span aria-hidden="true" className="ground-number">
              {card.count}
            </span>
            <div className="ground-words">
              <div data-shown={!swapped[i]}>
                <h2
                  ref={(el) => {
                    if (!swapped[i]) headings.current[i] = el
                  }}
                  tabIndex={-1}
                >
                  <span className="visually-hidden">{card.count} </span>
                  {card.thing}
                </h2>
                <p>{card.line}</p>
              </div>
              <div data-shown={swapped[i]}>
                <h2
                  className="ground-swapped"
                  ref={(el) => {
                    if (swapped[i]) headings.current[i] = el
                  }}
                  tabIndex={-1}
                >
                  {card.swap}
                </h2>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="visually-hidden" role="status">
        {swapped[index] ? words.cards[index]!.swap : ''}
      </p>

      {/* Optional: something to touch while counting. */}
      <div className="ground-taps">
        {found[index]!.map((on, n) => (
          <button
            key={`${index}-${n}`}
            type="button"
            aria-label={`${n + 1} ${words.found}`}
            aria-pressed={on}
            onClick={() => setFound((all) => all.map((card, i) => (i === index ? card.map((was, m) => (m === n ? !was : was)) : card)))}
          />
        ))}
      </div>

      <div className="tool-controls">
        <Button onClick={() => go(index + 1)}>{words.next}</Button>
        {/* Hidden, not removed, on the first card: nothing beside it may move. */}
        <Button kind="text" className="ground-back" data-first={index === 0} onClick={() => go(index - 1)}>
          {words.back}
        </Button>
        <Button kind="text" aria-pressed={swapped[index]} onClick={() => setSwapped((all) => all.map((was, i) => (i === index ? !was : was)))}>
          {words.swap}
        </Button>
        {stop}
      </div>
    </div>
  )
}
