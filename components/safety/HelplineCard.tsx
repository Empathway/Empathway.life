import { Icon } from '@/components/shell/icons'
import { shared } from '@/content/copy'
import { formatDate, smsHref, telHref, textLabel, type Helpline } from '@/content/helplines'

/** One service on /help (DESIGN.md 4.3). Everything shown is read from the entry. */
export function HelplineCard({ helpline }: { helpline: Helpline }) {
  const words = shared.help
  const { id, name, about, call, text, email, note, hours, cost, lastChecked } = helpline
  const numbers = [...new Set([call?.display, text?.display].filter(Boolean))]
  return (
    <article className="helpline" aria-labelledby={id}>
      <h3 id={id}>{name}</h3>
      <p className="helpline-about">{about}</p>
      <div className="helpline-actions">
        {call && (
          <a className="help-button" href={telHref(call)}>
            <Icon name="phone" />
            <span>
              {words.call} <span className="whole">{call.display}</span>
            </span>
          </a>
        )}
        {text && (
          <a className={call ? 'help-button help-button-2' : 'help-button'} href={smsHref(text)}>
            <Icon name="message" />
            {textLabel(text)}
          </a>
        )}
      </div>
      {/* On a computer tel: may do nothing, so the numbers are also plain text to copy. */}
      <p className="on-computer helpline-small">
        {words.number} <span className="copyable">
          {numbers.map((number, i) => (
            <span key={number}>
              {i > 0 && ' · '}
              <span className="whole">{number}</span>
            </span>
          ))}
        </span>
      </p>
      {email && (
        <p className="helpline-small">
          {words.email} <a href={`mailto:${email}`}>{email}</a>
        </p>
      )}
      {note && <p className="helpline-small">{note}</p>}
      <p className="helpline-meta">
        {hours} · {cost} {cost.endsWith('.') ? '' : '· '}
        {words.checked} <time dateTime={lastChecked}>{formatDate(lastChecked)}</time>
      </p>
    </article>
  )
}
