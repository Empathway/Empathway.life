import type { ReactNode } from 'react'
import { shared } from '@/content/copy'

/**
 * The smallest header, for documents without the layout (global-error and
 * offline). "Get help now" keeps its place as the second Tab stop.
 */
export function BareFrame({ preview, children }: { preview: boolean; children: ReactNode }) {
  const words = shared.header
  return (
    <>
      <a className="skip-link" href="#main">
        {words.skip}
      </a>
      {preview && <p className="preview-banner">{shared.previewBanner}</p>}
      <header className="site-header">
        <div className="header-row">
          <a className="help-now" href="/help">
            {words.helpNow}
          </a>
          <a className="brand" href="/" aria-label={words.homeLabel} translate="no">
            {words.wordmark}
          </a>
        </div>
      </header>
      {children}
    </>
  )
}
