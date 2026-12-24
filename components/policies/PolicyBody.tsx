import type { ReactNode } from 'react'

const INLINE = /\*\*[^*]+\*\*|\[[^\]]*\]\([^)]*\)|\[[^\]]*\]|get help now/gi

/** The few marks CONTENT.md uses: bold, links, brackets still to fill, and "Get help now". */
function inline(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  let end = 0
  for (const match of text.matchAll(INLINE)) {
    const [token] = match
    parts.push(text.slice(end, match.index))
    end = match.index + token.length
    const link = /^\[([^\]]*)\]\(([^)]*)\)$/.exec(token)
    if (token.startsWith('**')) parts.push(<strong key={end}>{inline(token.slice(2, -2))}</strong>)
    else if (link) {
      parts.push(
        <a key={end} href={link[2]} rel="noopener noreferrer">
          {link[1]}
        </a>,
      )
    } else if (token.startsWith('[')) {
      // Preview only: public never shows a page or section that still has one.
      parts.push(
        <mark key={end} className="missing">
          {token}
        </mark>,
      )
    } else {
      parts.push(
        <a key={end} href="/help">
          {token}
        </a>,
      )
    }
  }
  parts.push(text.slice(end))
  return parts
}

/** Headings, paragraphs and lists, straight from the markdown. The h1 is the caller's. */
export function PolicyBody({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let items: string[] = []
  const lines = [...text.split('\n'), '']
  lines.forEach((line, index) => {
    if (line.startsWith('- ')) {
      items.push(line.slice(2))
      return
    }
    if (items.length > 0) {
      blocks.push(
        <ul key={`list-${index}`}>
          {items.map((item) => (
            <li key={item}>{inline(item)}</li>
          ))}
        </ul>,
      )
      items = []
    }
    if (line === '' || line.startsWith('# ')) return
    if (line.startsWith('## ')) blocks.push(<h2 key={index}>{inline(line.slice(3))}</h2>)
    else blocks.push(<p key={index}>{inline(line)}</p>)
  })
  return <>{blocks}</>
}
