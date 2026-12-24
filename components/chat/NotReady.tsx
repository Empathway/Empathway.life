import words from '@/content/chat-page.json'
import { pages, shared } from '@/content/copy'

/**
 * The public page while chat is not approved (BUILD-GUIDE step 12). The sentence
 * is shown exactly as written; the two names in it are the links.
 */
export function NotReady() {
  const links = [
    [shared.names.reset, '/reset'],
    [shared.header.helpNow, '/help'],
  ] as const
  const parts = words.notReady.split(new RegExp(`(${links.map(([name]) => name).join('|')})`))
  return (
    <main id="main" className="page chat-not-ready" data-quiet>
      <h1>{pages['/chat'].h1}</h1>
      <p>
        {parts.map((part) => {
          const link = links.find(([name]) => name === part)
          return link ? (
            <a key={part} href={link[1]}>
              {part}
            </a>
          ) : (
            part
          )
        })}
      </p>
    </main>
  )
}
