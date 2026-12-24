import { HelplineCard } from '@/components/safety/HelplineCard'
import { Icon } from '@/components/shell/icons'
import { pages, shared } from '@/content/copy'
import { emergencyNumbers, supportLines, telHref } from '@/content/helplines'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/help')

/** DESIGN.md 4.3 and PAGE-LAYOUTS.md 3. No decoration, and no script of its own. */
export default function Page() {
  const words = shared.help
  const [first, second] = emergencyNumbers
  return (
    <main id="main" className="page help-page" data-quiet="">
      <h1>{pages['/help'].h1}</h1>

      <div className="emergency">
        <p>
          <strong>
            {words.emergency} {first?.display} {words.or} {second?.display}.
          </strong>
        </p>
        <div className="emergency-actions">
          {emergencyNumbers.map((call, index) => (
            <a key={call.tel} className={index === 0 ? 'help-button' : 'help-button help-button-2'} href={telHref(call)}>
              <Icon name="phone" />
              {words.call} {call.display}
            </a>
          ))}
        </div>
      </div>

      <p className="on-computer helpline-small">{words.computer}</p>

      <h2>{words.lines}</h2>
      {supportLines.map((helpline) => (
        <HelplineCard key={helpline.id} helpline={helpline} />
      ))}

      <h2>{words.otherCountry}</h2>
      <p>
        <a href={words.otherUrl} rel="noopener noreferrer">
          {words.otherLink}
          <Icon name="outside" />
        </a>{' '}
        {words.otherAfter}
      </p>

      <h2>{words.waitHeading}</h2>
      <p>{words.wait}</p>

      <h2>{words.worriedHeading}</h2>
      <p>
        {words.worried} {words.worriedDanger} {first?.display} {words.or} {second?.display}.
      </p>

      <p>
        <a className="next-step" href="/reset">
          {words.breathe}
        </a>
      </p>
    </main>
  )
}
