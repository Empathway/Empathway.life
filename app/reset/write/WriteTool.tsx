'use client'

import { useEffect, useRef, useState } from 'react'
import { ToolFrame, type ToolControls } from '@/components/reset/ToolFrame'
import { Button } from '@/components/ui/Button'
import words from '@/content/reset/write.json'
import { deleteNote, keepNote, readNote } from '@/lib/storage'
import { addStarter, statusFor, unsaved, type Kept } from './text'
import { useLeaveWarning } from './useLeaveWarning'
import './write.css'

/**
 * What is typed here is held in memory and nowhere else, until "Keep on this
 * device". It is not checked, counted or read (DESIGN.md 12.3).
 */
export function WriteTool() {
  // Kept above the frame: ending the exercise or "Again" must never lose words.
  const [text, setText] = useState('')
  const [kept, setKept] = useState<Kept>({ text: null, news: null })
  const [stored, setStored] = useState(false)

  useLeaveWarning(unsaved(text, kept))

  useEffect(() => {
    const note = readNote()
    setStored(note.exists)
    if (note.text === null) return
    // Never over words already typed.
    setText((now) => now || note.text!)
    setKept({ text: note.text, news: 'returning' })
  }, [])

  const write = (next: string) => {
    setText(next)
    setKept((now) => (now.news ? { ...now, news: null } : now))
  }

  return (
    <ToolFrame tool="write">
      {(controls) => (
        <Write
          {...controls}
          text={text}
          write={write}
          status={words[statusFor(text, kept)]}
          stored={stored}
          keep={() => {
            const ok = keepNote(text)
            if (ok) setStored(true)
            setKept((now) => (ok ? { text, news: 'kept' } : { ...now, news: 'failed' }))
          }}
          remove={() => {
            const ok = deleteNote()
            if (ok) setStored(false)
            setKept((now) => (ok ? { text: null, news: 'deleted' } : { ...now, news: 'failed' }))
          }}
        />
      )}
    </ToolFrame>
  )
}

type Props = ToolControls & {
  text: string
  write: (text: string) => void
  status: string
  stored: boolean
  keep: () => void
  remove: () => void
}

function Write({ finish, stop, text, write, status, stored, keep, remove }: Props) {
  const box = useRef<HTMLTextAreaElement>(null)
  const cursor = useRef<number | null>(null)
  const keepButton = useRef<HTMLButtonElement>(null)

  // After a starter, the cursor goes to the end of its words.
  useEffect(() => {
    if (cursor.current === null) return
    box.current?.focus()
    box.current?.setSelectionRange(cursor.current, cursor.current)
    cursor.current = null
  }, [text])

  const start = (starter: string) => {
    const next = addStarter(text, starter, box.current?.selectionEnd ?? text.length)
    cursor.current = next.cursor
    write(next.text)
  }

  const saveFile = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    // A plain name: the file list should not say where it came from.
    link.download = 'note.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="write">
      <label htmlFor="writing" className="field-label write-label">
        {words.label}
      </label>
      <div className="write-starters">
        {words.starters.map((starter, i) => (
          <button key={starter} type="button" className={`slip slip-${i}`} onClick={() => start(starter)}>
            <span aria-hidden="true" className="slip-paper" />
            <span className="slip-word">{starter}</span>
          </button>
        ))}
      </div>
      <textarea
        ref={box}
        id="writing"
        name="writing"
        className="field-input"
        rows={12}
        value={text}
        onChange={(event) => write(event.target.value)}
        // Nothing may send these words anywhere: some spell checkers and form
        // helpers do, so they are asked to stay away.
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        data-gramm="false"
        data-1p-ignore=""
        data-lpignore="true"
      />
      <p className="write-status" role="status">
        {status}
      </p>
      <div className="write-keeping">
        <Button ref={keepButton} kind="secondary" disabled={text.trim() === ''} onClick={keep}>
          {words.keep}
        </Button>
        {stored && (
          <Button
            kind="secondary"
            onClick={() => {
              remove()
              // This button goes away, so focus moves beside it first.
              ;(keepButton.current?.disabled ? box.current : keepButton.current)?.focus()
            }}
          >
            {words.delete}
          </Button>
        )}
      </div>
      <div className="write-other">
        <Button kind="text" disabled={text === ''} onClick={saveFile}>
          {words.saveFile}
        </Button>
        <Clear disabled={text === ''} onClear={() => write('')} after={box} />
      </div>
      <div className="tool-controls">
        <Button kind="secondary" onClick={finish}>
          {words.next}
        </Button>
        {stop}
      </div>
    </div>
  )
}

/** "Clear…" and then a second choice, with words from CONTENT.md 1. */
function Clear({ disabled, onClear, after }: { disabled: boolean; onClear: () => void; after: React.RefObject<HTMLTextAreaElement | null> }) {
  const [asking, setAsking] = useState(false)
  const ask = useRef<HTMLButtonElement>(null)
  const keep = useRef<HTMLButtonElement>(null)
  const moved = useRef(false)

  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    ;(asking ? keep : ask).current?.focus()
  }, [asking])

  const change = (next: boolean) => {
    moved.current = true
    setAsking(next)
  }

  if (!asking) {
    return (
      <Button ref={ask} kind="text" disabled={disabled} onClick={() => change(true)}>
        {words.clear}
      </Button>
    )
  }

  return (
    <div
      role="group"
      aria-label={words.clearQuestion}
      className="hold-ask"
      onKeyDown={(event) => {
        if (event.key === 'Escape') change(false)
      }}
    >
      <p>{words.clearQuestion}</p>
      <div className="hold-answers">
        <Button
          kind="secondary"
          className="btn-danger"
          onClick={() => {
            onClear()
            setAsking(false)
            after.current?.focus()
          }}
        >
          {words.clearIt}
        </Button>
        <Button ref={keep} kind="secondary" onClick={() => change(false)}>
          {words.keepIt}
        </Button>
      </div>
    </div>
  )
}
