import { shared } from '@/content/copy'
import { HeaderFrame, NavLink } from './current'
import { Mark } from './Mark'
import { MobileMenu } from './MobileMenu'
import { mainNav } from './nav'

/**
 * DESIGN.md 4.2 and 11.2. "Get help now" comes first in the HTML so that it is
 * the second Tab stop; CSS places it at the right.
 */
export function Header() {
  const words = shared.header
  return (
    <HeaderFrame>
      <div className="header-row">
        <a className="help-now" href="/help">
          {words.helpNow}
        </a>
        <a className="brand" href="/" aria-label={words.homeLabel}>
          <Mark width={54} height={46} />
          <span translate="no">{words.wordmark}</span>
        </a>
        <nav className="tabs" aria-label="Main">
          <ul>
            {mainNav.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{item.name}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <MobileMenu />
      </div>
    </HeaderFrame>
  )
}
