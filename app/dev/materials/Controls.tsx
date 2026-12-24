'use client'

import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Paper } from '@/components/paper/Paper'
import { PaperSlip } from '@/components/paper/PaperSlip'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field } from '@/components/ui/Field'
import { HoldToConfirm } from '@/components/ui/HoldToConfirm'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusMessage } from '@/components/ui/StatusMessage'
import { useDelayedFlag } from '@/components/ui/useDelayedFlag'
import { useUnsavedWarning } from '@/components/ui/useUnsavedWarning'

const checkEmail = (value: string) => {
  if (!value) return 'We need an email address to write to you.'
  return /^\S+@\S+\.\S+$/.test(value) ? undefined : 'Email needs an @, like name@mail.com.'
}

function States({ children }: { children: [string, ReactNode][] }) {
  return (
    <ul className="states">
      {children.map(([name, control]) => (
        <li key={name}>
          <span className="state-name">{name}</span>
          {control}
        </li>
      ))}
    </ul>
  )
}

/** A button that shows loading, then success, when pressed. */
function LiveButton() {
  const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle')
  return (
    <Button
      loading={state === 'loading'}
      loadingLabel="Joining…"
      success={state === 'success'}
      successLabel="Joined"
      onClick={() => {
        setState('loading')
        setTimeout(() => setState('success'), 1500)
      }}
    >
      Join the waitlist
    </Button>
  )
}

const kinds = [
  ['primary', 'Start'],
  ['secondary', 'Pause'],
  ['text', 'Stop'],
] as const

export function Controls() {
  return (
    <>
      <section aria-labelledby="buttons" data-shot="buttons">
        <h2 id="buttons">Buttons</h2>
        <h3>Try them</h3>
        <div className="spread" data-testid="live-buttons">
          <LiveButton />
          <Button kind="secondary">Something else</Button>
          <Button kind="text" arrow>
            See all workshops
          </Button>
        </div>
        {kinds.map(([kind, words]) => (
          <div key={kind}>
            <h3>{kind[0]!.toUpperCase() + kind.slice(1)}</h3>
            <States>
              {[
                ['normal', <Button kind={kind} arrow={kind === 'text'}>{words}</Button>],
                ['hover', <Button kind={kind} arrow={kind === 'text'} data-state="hover">{words}</Button>],
                ['keyboard focus', <Button kind={kind} arrow={kind === 'text'} data-state="focus">{words}</Button>],
                ['pressed', <Button kind={kind} arrow={kind === 'text'} data-state="active">{words}</Button>],
                ['disabled', <Button kind={kind} disabled>{words}</Button>],
                ['loading', <Button kind={kind} loading loadingLabel="Joining…">{words}</Button>],
                [
                  'error',
                  <>
                    <Button kind={kind}>Try again</Button>
                    <StatusMessage tone="error">That didn’t save. Your details are still here.</StatusMessage>
                  </>,
                ],
                ['success', <Button kind={kind} success successLabel="Copied.">{words}</Button>],
              ]}
            </States>
          </div>
        ))}
      </section>

      <Slips />
      <Fields />
      <FormDemo />
      <Holding />
      <Messages />
      <Lists />
    </>
  )
}

const moods = ['anxious', 'tired', 'overwhelmed', 'actually okay']

function Slips() {
  const [chosen, setChosen] = useState<string[]>([])
  const none = () => {}
  return (
    <section aria-labelledby="slips" data-shot="slips">
      <h2 id="slips">Paper slips</h2>
      <div className="spread" data-testid="live-slips">
        {moods.map((mood) => (
          <PaperSlip
            key={mood}
            id={`mood-${mood}`}
            pressed={chosen.includes(mood)}
            onToggle={(on) => setChosen(on ? [...chosen, mood] : chosen.filter((m) => m !== mood))}
          >
            {mood}
          </PaperSlip>
        ))}
      </div>
      <h3>Each state</h3>
      <States>
        {[
          ['normal', <PaperSlip id="s-normal" pressed={false} onToggle={none}>numb</PaperSlip>],
          ['hover', <PaperSlip id="s-hover" pressed={false} onToggle={none} data-state="hover">numb</PaperSlip>],
          ['keyboard focus', <PaperSlip id="s-focus" pressed={false} onToggle={none} data-state="focus">numb</PaperSlip>],
          ['pressed down', <PaperSlip id="s-active" pressed={false} onToggle={none} data-state="active">numb</PaperSlip>],
          ['chosen', <PaperSlip id="s-chosen" pressed onToggle={none}>numb</PaperSlip>],
          ['disabled', <PaperSlip id="s-disabled" pressed={false} onToggle={none} disabled>numb</PaperSlip>],
        ]}
      </States>
    </section>
  )
}

function Fields() {
  const [writing, setWriting] = useState('')
  useUnsavedWarning(writing.trim() !== '')
  const example = { placeholder: 'name@mail.com…', autoComplete: 'off', type: 'email' as const }
  return (
    <section aria-labelledby="fields" data-shot="fields">
      <h2 id="fields">Fields</h2>
      <States>
        {[
          ['normal', <Field label="Email" {...example} hint="We’ll write once." />],
          ['hover', <Field label="Email" {...example} data-state="hover" />],
          ['keyboard focus', <Field label="Email" {...example} data-state="focus" />],
          ['pressed', <Field label="Email" {...example} data-state="active" />],
          ['disabled', <Field label="Email" {...example} disabled />],
          ['loading (read only)', <Field label="Email" {...example} readOnly defaultValue="name@mail.com" />],
          ['error', <Field label="Email" {...example} defaultValue="name.mail.com" error="Email needs an @, like name@mail.com." />],
          ['success', <Field label="Email" {...example} defaultValue="name@mail.com" success="Copied." />],
        ]}
      </States>
      <h3>Tick boxes</h3>
      <States>
        {[
          ['normal', <Field type="checkbox" label="I’m 18 or over." />],
          ['hover', <Field type="checkbox" label="I’m 18 or over." data-state="hover" />],
          ['keyboard focus', <Field type="checkbox" label="I’m 18 or over." data-state="focus" />],
          ['pressed', <Field type="checkbox" label="I’m 18 or over." data-state="active" />],
          ['ticked', <Field type="checkbox" label="I’m 18 or over." defaultChecked />],
          ['disabled', <Field type="checkbox" label="I’m 18 or over." disabled />],
          ['error', <Field type="checkbox" label="I’m 18 or over." error="Tick this box so we can keep your email." />],
        ]}
      </States>
      <h3>Long writing</h3>
      <div style={{ maxWidth: 640 }}>
        <Field
          type="textarea"
          label="Write whatever you like. Nobody else can see this."
          hint="Not saved. It disappears when you leave this page."
          value={writing}
          onChange={(event) => setWriting(event.target.value)}
        />
      </div>
    </section>
  )
}

/** Sends nothing. It shows: let people send, then move to the first problem. */
function FormDemo() {
  const email = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const agree = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const [errors, setErrors] = useState<{ email?: string; agree?: string }>({})
  const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle')

  const send = (event: FormEvent) => {
    event.preventDefault()
    const found = {
      email: checkEmail(email.current!.value.trim()),
      agree: agree.current!.checked ? undefined : 'Tick this box so we can keep your email.',
    }
    setErrors(found)
    if (found.email) return email.current!.focus()
    if (found.agree) return agree.current!.focus()
    setState('loading')
    setTimeout(() => setState('success'), 1200)
  }

  return (
    <section aria-labelledby="form" data-shot="form">
      <h2 id="form">A form on kraft</h2>
      <Paper variant="kraft" style={{ maxWidth: 560 }}>
        <form className="demo-form" method="post" noValidate onSubmit={send}>
          <Field label="What should we call you?" optional name="name" autoComplete="name" maxLength={80} />
          <Field
            ref={email}
            label="Email"
            type="email"
            name="email"
            maxLength={254}
            validate={checkEmail}
            error={errors.email}
            onInput={() => setErrors((now) => (now.email && !checkEmail(email.current!.value.trim()) ? { ...now, email: undefined } : now))}
          />
          <Field
            ref={agree}
            type="checkbox"
            name="agree"
            label="Keep my email so you can tell me when sessions open. I can ask you to delete it at any time."
            error={errors.agree}
            onChange={() => setErrors((now) => ({ ...now, agree: undefined }))}
          />
          <div>
            <Button type="submit" loading={state === 'loading'} loadingLabel="Joining…">
              Join the waitlist
            </Button>
          </div>
          <StatusMessage tone="success">{state === 'success' && 'You’re on the list.'}</StatusMessage>
        </form>
      </Paper>
    </section>
  )
}

function Holding() {
  const [cleared, setCleared] = useState(0)
  return (
    <section aria-labelledby="hold" data-shot="hold">
      <h2 id="hold">Hold to confirm</h2>
      <div data-testid="live-hold">
        <HoldToConfirm label="Hold to clear" onConfirm={() => setCleared((n) => n + 1)} />
      </div>
      <p data-testid="cleared">Cleared {cleared} times</p>
      <StatusMessage tone="success">{cleared > 0 && 'Deleted.'}</StatusMessage>
      <h3>Each state</h3>
      <States>
        {[
          ['holding', <button type="button" className="btn btn-secondary hold-button" data-hold="holding" style={{ '--hold-ms': '0ms' } as object}><span className="btn-face">Hold to clear</span><span aria-hidden="true" className="hold-line" /></button>],
          ['done', <button type="button" className="btn btn-secondary hold-button" data-hold="done" style={{ '--hold-ms': '0ms' } as object}><span className="btn-face">Hold to clear</span><span aria-hidden="true" className="hold-line" /></button>],
          ['hover', <button type="button" className="btn btn-secondary hold-button" data-state="hover"><span className="btn-face">Hold to clear</span></button>],
          ['keyboard focus', <button type="button" className="btn btn-secondary hold-button" data-state="focus"><span className="btn-face">Hold to clear</span></button>],
          ['disabled', <HoldToConfirm label="Hold to clear" onConfirm={() => {}} disabled />],
        ]}
      </States>
    </section>
  )
}

function Messages() {
  return (
    <section aria-labelledby="messages" data-shot="messages">
      <h2 id="messages">Status messages</h2>
      <div style={{ maxWidth: 640, display: 'grid', gap: 16 }}>
        <StatusMessage>Here’s what you kept last time.</StatusMessage>
        <StatusMessage tone="success">Kept on this device. Anyone who uses this browser could open it.</StatusMessage>
        <StatusMessage tone="error" action={<Button kind="text">Try again</Button>}>
          That didn’t save. Your details are still here.
        </StatusMessage>
      </div>
    </section>
  )
}

function Lists() {
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const showSkeleton = useDelayedFlag(loading)
  return (
    <section aria-labelledby="lists" data-shot="lists">
      <h2 id="lists">Lists: loading and empty</h2>
      <Button
        kind="secondary"
        onClick={() => {
          setLoaded(false)
          setLoading(true)
          setTimeout(() => {
            setLoading(false)
            setLoaded(true)
          }, 1000)
        }}
      >
        Load the list
      </Button>
      <div className="sheets" style={{ marginTop: 32 }}>
        <div data-testid="live-list">
          {showSkeleton ? (
            <Skeleton />
          ) : (
            loaded && (
              <div className="fade-in">
                <h3>Breathe</h3>
                <p>Follow a circle, slowly.</p>
              </div>
            )
          )}
        </div>
        <Skeleton />
        <EmptyState title="Nothing on the board yet" actions={<Button>Try something in Reset</Button>}>
          <p>We’re still planning. Until then, these might help.</p>
        </EmptyState>
      </div>
    </section>
  )
}
