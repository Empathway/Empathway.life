'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Paper } from '@/components/paper/Paper'
import { Ticket } from '@/components/paper/Ticket'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { StatusMessage } from '@/components/ui/StatusMessage'
import { reducedMotionNow } from '@/lib/useReducedMotion'
import { joinWaitlist } from '@/lib/waitlist/client'
import { CONSENT_VERSION, emailProblem, LIMITS, MIN_ELAPSED_MS, validate, type Problems } from '@/lib/waitlist/fields'
import { words } from './words'

type Errors = Partial<Record<'email' | 'adult' | 'consent', string>>

const emailMessage = (value: string) => {
  const problem = emailProblem(value)
  if (!problem) return undefined
  return problem === 'required' ? words.errors.emailRequired : words.errors.emailFormat
}

const messages = (problems: Problems): Errors => ({
  email: problems.email && (problems.email === 'required' ? words.errors.emailRequired : words.errors.emailFormat),
  adult: problems.adult && words.errors.adult,
  consent: problems.consent && words.errors.consent,
})

/** Sends to our own site only. What is typed stays in the fields, whatever happens. */
export function WaitlistForm({ contactEmail, showMissing }: { contactEmail: string | null; showMissing: boolean }) {
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [slow, setSlow] = useState(false)
  const [notice, setNotice] = useState<'failed' | 'slowDown' | null>(null)
  const [savedAs, setSavedAs] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  // Until then the button is off, so a form can never be sent without the script.
  const [ready, setReady] = useState(false)
  const shownAt = useRef(0)
  const busy = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    shownAt.current = performance.now()
    setReady(true)
  }, [])

  // The stub tears off, then the message takes the ticket's place.
  useEffect(() => {
    if (savedAs === null) return
    const timer = setTimeout(() => setDone(true), reducedMotionNow() ? 0 : 500)
    return () => clearTimeout(timer)
  }, [savedAs])
  useEffect(() => {
    if (done) heading.current?.focus()
  }, [done])

  const focusFirst = (found: Errors) => {
    const first = (['email', 'adult', 'consent'] as const).find((name) => found[name])
    if (first) (form.current?.elements.namedItem(first) as HTMLInputElement | null)?.focus()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy.current) return
    const data = new FormData(event.currentTarget)
    const body = {
      email: String(data.get('email') ?? '').trim(),
      name: String(data.get('name') ?? '').trim() || null,
      heardFrom: String(data.get('heardFrom') ?? '').trim() || null,
      adult: data.get('adult') === 'on',
      consent: data.get('consent') === 'on',
      consentVersion: CONSENT_VERSION,
      website: String(data.get('website') ?? ''),
    }
    const checked = validate(body)
    const found = 'problems' in checked ? messages(checked.problems) : {}
    setErrors(found)
    setNotice(null)
    if ('problems' in checked) return focusFirst(found)

    busy.current = true
    setSending(true)
    // The server takes nothing sent within 2 seconds, so wait rather than be refused.
    const early = MIN_ELAPSED_MS - (performance.now() - shownAt.current)
    if (early > 0) await new Promise((resolve) => setTimeout(resolve, early))
    const elapsedMs = Math.max(MIN_ELAPSED_MS, Math.round(performance.now() - shownAt.current))
    const outcome = await joinWaitlist({ ...body, elapsedMs }, { onSlow: () => setSlow(true) })
    busy.current = false
    setSending(false)
    setSlow(false)

    if (outcome.kind === 'saved') return setSavedAs(body.email)
    if (outcome.kind === 'invalid') {
      const refused = messages(outcome.fields)
      setErrors(refused)
      if (Object.values(refused).some(Boolean)) return focusFirst(refused)
    }
    setNotice(outcome.kind === 'slow_down' ? 'slowDown' : 'failed')
  }

  const clear = (name: keyof Errors) => setErrors((now) => ({ ...now, [name]: undefined }))

  if (done) {
    return (
      <Paper className="sessions-done">
        <h2 ref={heading} tabIndex={-1} aria-describedby="sessions-done-text">
          {words.done.heading}
        </h2>
        <p id="sessions-done-text">
          {words.done.before} <strong translate="no">{savedAs}</strong> {words.done.after}
        </p>
        <p className="sessions-done-links">
          <a className="btn btn-secondary" href="/reset">
            {words.done.reset}
          </a>
          <a href="/help">{words.done.help}</a>
        </p>
      </Paper>
    )
  }

  const address = contactEmail ?? (showMissing ? '[contact email]' : null)

  return (
    <>
      <noscript>
        <style>{'.sessions-holder{display:none}'}</style>
        <p className="sessions-noscript">{words.noScript}</p>
      </noscript>
      <div className="sessions-holder">
        <Ticket size="large" stub={words.stub} torn={savedAs !== null} className="sessions-ticket">
          <form ref={form} className="sessions-form" method="post" noValidate onSubmit={submit}>
            <Field label={words.name} name="name" optional autoComplete="name" maxLength={LIMITS.name} />
            <Field
              label={words.email}
              name="email"
              type="email"
              required
              maxLength={LIMITS.email}
              validate={emailMessage}
              error={errors.email}
              onChange={(event) => {
                if (errors.email && !emailMessage(event.currentTarget.value)) clear('email')
              }}
            />
            <Field label={words.heardFrom} name="heardFrom" optional autoComplete="off" maxLength={LIMITS.heardFrom} />
            <Field label={words.adult} name="adult" type="checkbox" required error={errors.adult} onChange={() => clear('adult')} />
            <Field
              label={
                <>
                  {words.consent} <a href="/privacy">{words.privacy}</a>
                </>
              }
              name="consent"
              type="checkbox"
              required
              error={errors.consent}
              onChange={() => clear('consent')}
            />
            {/* A trap for robots. People never see, reach or hear it. */}
            <div className="visually-hidden" aria-hidden="true">
              <label>
                Website
                <input name="website" type="text" tabIndex={-1} autoComplete="off" data-1p-ignore="" data-lpignore="true" />
              </label>
            </div>
            <div className="sessions-send">
              <Button type="submit" loading={sending} loadingLabel={words.joining} disabled={!ready}>
                {words.join}
              </Button>
            </div>
            <StatusMessage>{slow ? words.slow : null}</StatusMessage>
            <StatusMessage
              tone="error"
              action={
                notice === 'failed' ? (
                  <span>
                    <Button kind="text" type="submit">
                      {words.errors.tryAgain}
                    </Button>
                    {address && (
                      <>
                        {contactEmail ? <a href={`mailto:${contactEmail}`}>{words.errors.orEmail}</a> : `${words.errors.orEmail} ${address}`}
                      </>
                    )}
                  </span>
                ) : undefined
              }
            >
              {notice ? words.errors[notice] : null}
            </StatusMessage>
          </form>
        </Ticket>
      </div>
    </>
  )
}
