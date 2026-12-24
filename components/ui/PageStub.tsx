import { pages, type PagePath } from '@/content/copy'

/** Step 1 only: the page's heading. Each later step replaces its use. */
export function PageStub({ path }: { path: PagePath }) {
  return (
    <main id="main" className="page">
      <h1>{pages[path].h1}</h1>
    </main>
  )
}
