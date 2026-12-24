'use client'

import { useEffect, useRef, useState } from 'react'
import { CrisisNote } from '@/components/safety/CrisisNote'
import { Button } from '@/components/ui/Button'
import { shared } from '@/content/copy'
import { toolName, toolPath, words } from './tools'

type Answer = keyof typeof words.answers
const answers = Object.keys(words.answers) as Answer[]

/**
 * "How was that?" (CONTENT.md 4.2). The answer lives in this component's memory
 * and nowhere else: it is never stored, sent or put in the address.
 */
export function AfterExercise({ tool, end, onAgain }: { tool: string; end?: string; onAgain: () => void }) {
  const [answer, setAnswer] = useState<Answer | null>(null)
  const question = useRef<HTMLHeadingElement>(null)

  const replyBox = useRef<HTMLDivElement>(null)

  useEffect(() => question.current?.focus(), [])

  // On a small screen the help would start below the fold. Bring it into view at
  // once: no movement. Focus stays on the button that was pressed.
  useEffect(() => {
    if (answer === 'worse') replyBox.current?.scrollIntoView({ block: 'nearest' })
  }, [answer])

  const somethingElse = (
    <a className="after-link" href="/reset">
      {words.somethingElse}
    </a>
  )

  return (
    <div className="after">
      <div className="tool-screen" data-fade="">
        {end && (
          <p id="after-end" className="after-end">
            {end}
          </p>
        )}
        <h2 id="after-question" ref={question} tabIndex={-1} aria-describedby={end ? 'after-end' : undefined}>
          {words.question}
        </h2>
        <div className="after-answers" role="group" aria-labelledby="after-question">
          {answers.map((id) => (
            <Button key={id} kind="secondary" aria-pressed={answer === id} onClick={() => setAnswer(id)}>
              {words.answers[id].label}
            </Button>
          ))}
        </div>
      </div>

      {/* Outside the fade, and always here, so that screen readers hear what appears in it.
          "Worse" shows help (DESIGN.md 4.7): straight and plain, nothing moves. */}
      <div ref={replyBox} role="status" className="after-reply">
        {answer && <p>{words.answers[answer].reply}</p>}
        {answer === 'same' && somethingElse}
        {answer === 'worse' && (
          <>
            <div className="after-help">
              <a className="help-button" href="/help">
                {shared.header.helpNow}
              </a>
              {/* A different exercise: Ground, unless Ground is the one that felt worse. */}
              {tool === 'ground' ? (
                <a className="help-button help-button-2" href="/reset">
                  {words.somethingElse}
                </a>
              ) : (
                <a className="help-button help-button-2" href={toolPath('ground')}>
                  {toolName('ground')}
                </a>
              )}
            </div>
            <CrisisNote size="line" />
          </>
        )}
      </div>

      {/* "Let's stop that one": after "Worse" there is no Again. */}
      {answer !== 'worse' && (
        <div className="after-next">
          <Button kind="text" onClick={onAgain}>
            {words.again}
          </Button>
          {answer !== 'same' && somethingElse}
        </div>
      )}
    </div>
  )
}
