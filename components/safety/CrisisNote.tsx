import { shared } from '@/content/copy'
import { emergencyNumbers, mainLines, smsHref, telHref, textLabel, type Helpline } from '@/content/helplines'
import type { CardWording } from '@/lib/chat/safety'

/**
 * The crisis words and numbers, in three sizes: the footer's panel, the chat
 * card (DESIGN.md 4.6) and its one-line form. It takes no style settings, on
 * purpose (13.1). Numbers come only from content/helplines.json.
 */
export function CrisisNote({
  size,
  wording = 'standard',
  softerSentence,
}: {
  size: 'panel' | 'card' | 'line'
  /** Card only: which words to use (DESIGN.md 4.5, rules 4 and 5). */
  wording?: CardWording
  softerSentence?: string | null
}) {
  const words = shared.crisis
  const forSomeoneElse = size === 'card' && wording === 'someone-else'

  const buttons = mainLines.flatMap((line: Helpline) => [
    ...(line.call
      ? [
          {
            href: telHref(line.call),
            label: (
              <span>
                Call {line.name}, <span className="whole">{line.call.display}</span>
              </span>
            ),
          },
        ]
      : []),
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
      {forSomeoneElse ? shared.help.worriedDanger : words.danger}{' '}
      {/* The two emergency numbers and the stop after them stay together. */}
      <span className="whole">
        {emergencyNumbers.map((call, index) => (
          <span key={call.tel}>
            {index > 0 && ` ${words.or} `}
            <a className="crisis-number" href={telHref(call)}>
              {call.display}
            </a>
          </span>
        ))}
        .
      </span>{' '}
      <a href="/help">{words.moreWays}</a>
    </p>
  )

  if (size === 'line') {
    return (
      <p className="crisis-note crisis-line">
        <strong>{words.needPerson}</strong>
        {mainLines.map((line) => (
          <a key={line.id} href={line.call ? telHref(line.call) : smsHref(line.text!)}>
            {line.call ? (
              <>
                <span className="sr-only">
                  {shared.help.call} {line.name},{' '}
                </span>
                {line.call.display}
              </>
            ) : (
              textLabel(line.text!)
            )}
          </a>
        ))}
        <a href="/help">
          {words.more}
          <span className="sr-only">{words.moreWays.slice(words.more.length)}</span>
        </a>
      </p>
    )
  }

  if (size === 'card') {
    return (
      <div className="crisis-note crisis-card">
        {forSomeoneElse ? (
          <>
            <p>
              <strong>{shared.help.worriedHeading}</strong>
            </p>
            <p>{shared.help.worried}</p>
          </>
        ) : (
          <p>
            <strong>{(wording === 'softer' && softerSentence) || words.card}</strong>
          </p>
        )}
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
