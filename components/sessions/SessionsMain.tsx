import { Ticket } from '@/components/paper/Ticket'
import { pages } from '@/content/copy'
import { site } from '@/content/site'
import { siteMode } from '@/lib/site-mode'
import { WaitlistForm } from './WaitlistForm'
import { words } from './words'
import './sessions.css'

/** DESIGN.md 12.5. With the waitlist off there is no form and no invitation to leave an email. */
export function SessionsMain({ open }: { open: boolean }) {
  return (
    <main id="main" className="sessions">
      <h1>{pages['/sessions'].h1}</h1>
      <p className="sessions-lead">
        {words.lead.notReady}
        {open && ` ${words.lead.invite}`}
      </p>
      <p className="sessions-crisis">
        {words.crisis.text}{' '}
        <strong>
          {words.crisis.ask} <a href="/help">{words.crisis.link}</a>
        </strong>
      </p>
      {open ? (
        <WaitlistForm contactEmail={site.contactEmail} showMissing={siteMode === 'preview'} />
      ) : (
        <Ticket size="large" stub={words.stub} className="sessions-ticket">
          <p className="sessions-closed">{words.closed}</p>
        </Ticket>
      )}
      <ol className="sessions-road" aria-label={words.roadmap.label}>
        {words.roadmap.stops.map((stop, i) => {
          // "Now" is only true once names can be taken.
          const now = open && i === 0
          return (
            <li key={stop} aria-current={now ? 'step' : undefined}>
              <strong>{stop}</strong>
              {now && <span>{words.roadmap.now}</span>}
            </li>
          )
        })}
      </ol>
    </main>
  )
}
