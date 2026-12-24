import { shared } from '@/content/copy'
import { NavLink } from './current'
import { Icon } from './icons'
import { mainNav } from './nav'

/**
 * A <dialog> opened by the HTML `command` attribute, so current browsers need no
 * script for it. lib/shell-script.ts covers older ones. With no script at all in
 * an older browser the same links are in the footer.
 */
const invoke = (command: 'show-modal' | 'close') => ({ command, commandfor: 'site-menu' })

export function MobileMenu() {
  const words = shared.header
  return (
    <>
      <button type="button" className="menu-button" aria-haspopup="dialog" {...invoke('show-modal')}>
        <Icon name="menu" />
        {words.menu}
      </button>
      <dialog id="site-menu" className="site-menu" closedby="any" aria-labelledby="site-menu-title">
        <div className="site-menu-sheet">
          <div className="site-menu-top">
            <h2 id="site-menu-title">{words.menu}</h2>
            <button type="button" className="menu-close" {...invoke('close')}>
              <Icon name="close" />
              {words.close}
            </button>
          </div>
          <nav aria-label="Main">
            <ul>
              {[{ href: '/', name: shared.names.home }, ...mainNav].map((item) => (
                <li key={item.href}>
                  <NavLink href={item.href}>{item.name}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <a className="help-now site-menu-help" href="/help">
            {words.helpNow}
          </a>
        </div>
      </dialog>
    </>
  )
}
