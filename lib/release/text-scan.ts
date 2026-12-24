/** Scans a finished build and the content files for text that must not be released. */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pages, shared } from '../../content/copy.ts'
import { fill, placeholders, plainText, policyIds } from '../../content/policies.ts'
import { strings, textProblems, visibleText } from './checks.ts'

export const listFiles = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => relative(dir, join(entry.parentPath, entry.name)))
        .sort()
    : []

export function scanText(root: string, distDir = '.next'): string[] {
  const problems: string[] = []

  // 1. The built pages, as a visitor gets them.
  const appDir = join(root, distDir, 'server', 'app')
  const html = listFiles(appDir).filter((file) => file.endsWith('.html'))
  if (html.length === 0) return [`No built pages in ${distDir}. Run npm run build:public first`]
  for (const file of html) {
    problems.push(...textProblems(visibleText(readFileSync(join(appDir, file), 'utf8')), `page ${file}`))
  }

  // 2. Scripts: words that only appear after JavaScript runs. Brackets are code there.
  const chunks = join(root, distDir, 'static')
  for (const file of listFiles(chunks).filter((name) => name.endsWith('.js'))) {
    const found = /\[(DECIDE|CHECK)\]|lorem ipsum/i.exec(readFileSync(join(chunks, file), 'utf8'))
    if (found) problems.push(`script ${file}: ${found[0]}`)
  }

  // 3. Content files, including wording that is not on a page yet.
  const content: [string, string][] = [...strings(pages, 'content/copy.ts pages'), ...strings(shared, 'content/copy.ts shared')]
  const contentDir = join(root, 'content')
  for (const file of listFiles(contentDir).filter((name) => name.endsWith('.json'))) {
    content.push(...strings(JSON.parse(readFileSync(join(contentDir, file), 'utf8')), `content/${file}`))
  }
  for (const [where, text] of content) problems.push(...textProblems(text, where))

  // 4. Policy words with the facts put in. Public pages leave brackets out, so look here too.
  const siteFile = join(contentDir, 'site.json')
  if (existsSync(siteFile)) {
    const site = JSON.parse(readFileSync(siteFile, 'utf8'))
    for (const id of policyIds) {
      const gaps = placeholders(plainText(fill(id, site)))
      problems.push(...gaps.flatMap((gap) => textProblems(gap, `content/policy-text.ts ${id}`)))
    }
  }

  return problems
}
