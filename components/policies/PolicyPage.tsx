import { approvals } from '@/content/approvals'
import { pages } from '@/content/copy'
import { NEEDS_APPROVAL, notReady, published, type PolicyId } from '@/content/policies'
import { site } from '@/content/site'
import { unapproved } from '@/lib/release/checks'
import { features, siteMode } from '@/lib/site-mode'
import '@/styles/policies.css'
import { PolicyBody } from './PolicyBody'

const signed = (ids: string[]) => unapproved(approvals.filter((entry) => ids.includes(entry.id))).length === 0

/** DESIGN.md 12.6 and PAGE-LAYOUTS.md 8: a plain 640 column, no decoration. */
export function PolicyPage({ id }: { id: PolicyId }) {
  const text = published(id, {
    site,
    preview: siteMode === 'preview',
    approved: signed([id]),
    reviewed: signed(approvals.map((entry) => entry.id).filter((other) => !(NEEDS_APPROVAL as string[]).includes(other))),
    chat: features.chat,
  })
  // About is not a policy (DESIGN.md 3.8 and 12.6), so it keeps the footer's note.
  return (
    <main id="main" className="page policy" data-quiet={id === 'about' ? undefined : ''}>
      <h1>{pages[`/${id}`].h1}</h1>
      {text === null ? <p>{notReady}</p> : <PolicyBody text={text} />}
    </main>
  )
}
