import { tools, words } from '@/components/reset/tools'
import { pages } from '@/content/copy'
import { pageMetadata } from '@/lib/page-metadata'
import '@/styles/reset.css'

export const metadata = pageMetadata('/reset')

/** DESIGN.md 12.3 and PAGE-LAYOUTS.md 5: almost empty on purpose. */
export default function Page() {
  return (
    <main id="main" className="page reset-page" data-quiet="">
      <h1>{pages['/reset'].h1}</h1>
      <p className="reset-lead">{words.lead}</p>
      <ul className="tool-list">
        {tools.map((tool) => (
          <li key={tool.id}>
            {/* The id is where Stop returns to (#breathe), so focus lands on this row. */}
            <a id={tool.id} href={tool.href}>
              <div className="tool-words">
                <h2>{tool.name}</h2>
                <p>{tool.sentence}</p>
              </div>
              <span className="tool-time">{tool.time}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  )
}
