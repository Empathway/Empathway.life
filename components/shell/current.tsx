'use client'

// The only client components in the shared frame. They exist because a layout
// cannot know the address: with them, the static HTML already carries
// aria-current and the "stay at the top" mark, so both work without JavaScript.
import { usePathname } from 'next/navigation'

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname()
  const current = path === href ? 'page' : href !== '/' && path.startsWith(`${href}/`) ? 'true' : undefined
  return (
    <a href={href} aria-current={current}>
      {children}
    </a>
  )
}

/** The header stays put on Chat and Reset (DESIGN.md 4.2). Elsewhere it scrolls away. */
export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const stays = path === '/chat' || path === '/reset' || path.startsWith('/reset/')
  return (
    <header className="site-header" data-stays={stays ? '' : undefined}>
      {children}
    </header>
  )
}
