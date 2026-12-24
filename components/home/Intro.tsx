import { shared } from '@/content/copy'
import { MARK } from '@/components/paper/PostageStamp'
import { words } from './content'
import { introScript } from './introScript'

/**
 * The intro (DESIGN.md 12.1): a paper page that inks the mark, then lifts away.
 * In the HTML it is not displayed; only the small script can show it, so without
 * JavaScript it never appears. The movement and the ending are CSS, so it ends
 * by itself even if no other script arrives. It is decoration: the page behind
 * is complete, and screen readers go straight to it.
 */
export function Intro() {
  return (
    <>
      <div className="intro" aria-hidden="true" data-home="intro">
        <div className="intro-page">
          <span className="intro-mark">
            <span>
              <img src="/logo/mark-cream-299.webp" alt="" width={MARK.width} height={MARK.height} loading="lazy" decoding="async" />
            </span>
          </span>
          <p className="intro-word" translate="no">
            {[...shared.header.wordmark.toUpperCase()].map((letter, i) => (
              <span key={i} style={{ animationDelay: `${0.9 + i * 0.05}s` }}>
                {letter}
              </span>
            ))}
          </p>
          <p className="intro-skip">{words.intro.skip}</p>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
    </>
  )
}
