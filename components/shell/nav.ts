import { shared } from '@/content/copy'
import { features } from '@/lib/site-mode'

/** Talk appears only when chat is on (docs/AUTOBUILD.md, "Two versions of the site"). */
export const mainNav: { href: string; name: string }[] = [
  ...(features.chat ? [{ href: '/chat', name: shared.names.chat }] : []),
  { href: '/reset', name: shared.names.reset },
  { href: '/workshops', name: shared.names.workshops },
  { href: '/sessions', name: shared.names.sessions },
]
