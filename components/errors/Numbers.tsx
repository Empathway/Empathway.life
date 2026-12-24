import { shared } from '@/content/copy'
import { emergencyNumbers, smsHref, supportLines, telHref, textLabel } from '@/content/helplines'

/**
 * Every helpline, written out, for pages that show when something has failed.
 * Straight and plain (DESIGN.md 4). Numbers come only from content/helplines.json.
 */
export function Numbers() {
  const words = shared.help
  return (
    <section className="crisis-note numbers" aria-labelledby="numbers-heading">
      <h2 id="numbers-heading">{words.lines}</h2>
      <p>
        <strong>{words.emergency}</strong>{' '}
        {emergencyNumbers.map((call, index) => (
          <span key={call.tel}>
            {index > 0 && ` ${words.or} `}
            <a className="crisis-number" href={telHref(call)}>
              {call.display}
            </a>
          </span>
        ))}
        .
      </p>
      <ul>
        {supportLines.map((line) => (
          <li key={line.id}>
            <strong>{line.name}</strong>
            <div className="numbers-links">
              {line.call && (
                <a href={telHref(line.call)}>
                  {words.call} {line.call.display}
                </a>
              )}
              {line.text && <a href={smsHref(line.text)}>{textLabel(line.text)}</a>}
            </div>
            <div className="numbers-small">
              {line.hours} · {line.cost}
            </div>
            {line.note && <div className="numbers-small">{line.note}</div>}
          </li>
        ))}
      </ul>
      <p>
        <a href="/help">{shared.crisis.moreWays}</a>
      </p>
    </section>
  )
}
