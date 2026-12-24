import { shared } from '@/content/copy'
import { emergencyNumbers, mainLines, smsHref, telHref, textLabel, type Helpline } from '@/content/helplines'

/**
 * The crisis words and numbers, in three sizes: the footer's panel, the chat
 * card (DESIGN.md 4.6) and its one-line form. It takes no style settings, on
 * purpose (13.1). Numbers come only from content/helplines.json.
 */
export function CrisisNote({ size }: { size: 'panel' | 'card' | 'line' }) {
  const words = shared.crisis

  const buttons = mainLines.flatMap((line: Helpline) => [
    ...(line.call ? [{ href: telHref(line.call), label: `Call ${line.name}, ${line.call.display}` }] : []),
    ...(line.text ? [{ href: smsHref(line.text), label: textLabel(line.text) }] : []),
  ])
  const actions = (
    <ul className="crisis-actions">
      {buttons.map((button, index) => (
        <li key={button.href}>
          <a className={index === 0 ? 'help-button' : 'help-button help-button-2'} href={button.href}>
            {button.label}
          </a>
        </li>
      ))}
    </ul>
  )
  const danger = (
    <p className="crisis-danger">
      {words.danger}{' '}
      {emergencyNumbers.map((call, index) => (
        <span key={call.tel}>
          {index > 0 && ` ${words.or} `}
          <a className="crisis-number" href={telHref(call)}>
            {call.display}
          </a>
        </span>
      ))}
      . <a href="/help">{words.moreWays}</a>
    </p>
  )

  if (size === 'line') {
    return (
      <p className="crisis-note crisis-line">
        {mainLines.map((line) => (
          <a key={line.id} href={line.call ? telHref(line.call) : smsHref(line.text!)}>
            {line.call ? `${line.name} ${line.call.display}` : textLabel(line.text!)}
          </a>
        ))}
        <a href="/help">{words.moreWays}</a>
      </p>
    )
  }

  if (size === 'card') {
    return (
      <div className="crisis-note" role="alert">
        <p>
          <strong>{words.card}</strong>
        </p>
        {actions}
        {danger}
      </div>
    )
  }

  return (
    <aside className="crisis-note crisis-panel" aria-labelledby="crisis-heading">
      <h2 id="crisis-heading">{words.panelHeading}</h2>
      <p>{words.panelLead}</p>
      {actions}
      {danger}
    </aside>
  )
}
