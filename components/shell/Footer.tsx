import { CrisisNote } from '@/components/safety/CrisisNote'
import { shared } from '@/content/copy'
import { site } from '@/content/site'
import { siteMode } from '@/lib/site-mode'
import { Mark } from './Mark'
import { mainNav } from './nav'

/** DESIGN.md 11.3: the dark ruled notebook page. Crisis help comes first. */
export function Footer() {
  const words = shared.footer
  const { names } = shared
  const links = [...mainNav, { href: '/about', name: names.about }]
  const policies = [
    { href: '/privacy', name: names.privacy },
    { href: '/terms', name: names.terms },
    { href: '/accessibility', name: names.accessibility },
  ]
  return (
    <footer className="site-footer">
      <div className="footer-paper" aria-hidden="true" />
      <div className="footer-inner">
        <p className="footer-note" aria-hidden="true">
          {words.note}
        </p>
        <CrisisNote size="panel" />
        <div className="footer-pages">
          <a className="footer-mark" href="/" aria-label={shared.header.homeLabel}>
            <Mark width={70} height={60} />
          </a>
          <nav aria-label="Footer">
            <ul>
              {links.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.name}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="footer-settings">
          <nav aria-label="Policies">
            <ul>
              {policies.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.name}</a>
                </li>
              ))}
            </ul>
          </nav>
          {/* Shown only once the script has run; the words follow <html data-motion>. */}
          <button type="button" className="motion-switch" data-motion-switch="">
            {words.reduceMovement} <span className="motion-on">{words.on}</span>
            <span className="motion-off">{words.off}</span>
          </button>
        </div>
        <p className="footer-disclaimer">{words.disclaimer}</p>
        {site.contactEmail ? (
          <p className="footer-contact">
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </p>
        ) : (
          // Public leaves the line out; preview shows what is missing.
          siteMode === 'preview' && (
            <p className="footer-contact missing">
              <mark>[contact email]</mark> missing
            </p>
          )
        )}
      </div>
    </footer>
  )
}
