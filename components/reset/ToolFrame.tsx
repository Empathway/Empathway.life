'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import '@/styles/reset.css'
import { AfterExercise } from './AfterExercise'
import { stopHref, toolName, words, type ToolId } from './tools'

export type ToolControls = {
  /** Call when the exercise ends. The tool is removed and "How was that?" takes its place. */
  finish: () => void
  /** The Stop button. Put it in the row with the tool's own buttons, on every screen of the tool. */
  stop: ReactNode
}

/**
 * The frame every Reset tool sits in (DESIGN.md 4.7 and 12.3): title, Stop,
 * and after it ends, the question. Everything is held in memory only.
 */
export function ToolFrame({
  tool,
  end,
  children,
}: {
  tool: ToolId
  /** The tool's closing words, for example "Time's up. No rush." */
  end?: string
  children: (controls: ToolControls) => ReactNode
}) {
  const [finished, setFinished] = useState(false)
  // Counts presses of Again, so that the tool starts afresh each time.
  const [run, setRun] = useState(0)
  const title = useRef<HTMLHeadingElement>(null)

  // Never on arrival: "Get help now" stays the second Tab stop.
  useEffect(() => {
    if (run > 0) title.current?.focus()
  }, [run])

  return (
    <main id="main" className="page tool-page" data-quiet="">
      <h1 ref={title} tabIndex={-1}>
        {toolName(tool)}
      </h1>
      {finished ? (
        <AfterExercise
          tool={tool}
          end={end}
          onAgain={() => {
            setFinished(false)
            setRun(run + 1)
          }}
        />
      ) : (
        <div key={run} className="tool-screen" data-fade={run > 0 ? '' : undefined}>
          {children({
            finish: () => setFinished(true),
            // A plain link: it needs no script, asks nothing, and leaving the
            // page ends anything the tool was running.
            stop: (
              <a className="btn btn-secondary tool-stop" href={stopHref(tool)}>
                {words.stop}
              </a>
            ),
          })}
        </div>
      )}
    </main>
  )
}
