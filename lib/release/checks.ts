/**
 * The conditions in docs/AUTOBUILD.md "The release check", as pure functions that
 * return a plain list of problems. scripts/launch-check.ts gathers the inputs.
 * Never weaken these to make the check pass.
 */
export const HELPLINE_MAX_AGE_DAYS = 45

const FORBIDDEN: [RegExp, string][] = [
  [/\[DECIDE\]/i, '[DECIDE]'],
  [/\[CHECK\]/i, '[CHECK]'],
  [/[[\]]/, 'square brackets'],
  [/\blorem\b/i, 'lorem'],
]

export function textProblems(text: string, where: string): string[] {
  return FORBIDDEN.filter(([pattern]) => pattern.test(text))
    .slice(0, 1)
    .map(([pattern, label]) => {
      const at = text.search(pattern)
      const excerpt = text.slice(Math.max(0, at - 30), at + 50).replace(/\s+/g, ' ').trim()
      return `${where}: ${label} in "${excerpt}"`
    })
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', lbrack: '[', rbrack: ']', lsqb: '[', rsqb: ']' }

function decode(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
    if (name.startsWith('#x') || name.startsWith('#X')) return String.fromCodePoint(parseInt(name.slice(2), 16))
    if (name.startsWith('#')) return String.fromCodePoint(Number(name.slice(1)))
    return ENTITIES[name] ?? whole
  })
}

/** Everything a visitor can read or hear: text, plus titles, labels, alt text and descriptions. */
export function visibleText(html: string): string {
  const stripped = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, ' ')
  const attributes: string[] = []
  for (const [tag] of stripped.matchAll(/<[a-z][^>]*>/gi)) {
    for (const [, , value = ''] of tag.matchAll(/\s(alt|title|aria-label|aria-description|placeholder)="([^"]*)"/gi)) {
      attributes.push(value)
    }
    if (/^<meta\b/i.test(tag) && /(name|property)="(description|og:title|og:description)"/i.test(tag)) {
      attributes.push(/\scontent="([^"]*)"/i.exec(tag)?.[1] ?? '')
    }
    if (/^<input\b/i.test(tag) && /type="(submit|button)"/i.test(tag)) {
      attributes.push(/\svalue="([^"]*)"/i.exec(tag)?.[1] ?? '')
    }
  }
  // Inline tags join words; other tags separate them.
  const body = stripped
    .replace(/<\/?(span|em|strong|b|i|a|mark|s|del|ins|small|sup|sub|abbr)\b[^>]*>/gi, '')
    .replace(/<[^>]+>/g, ' ')
  return decode([body, ...attributes].join(' ')).replace(/\s+/g, ' ').trim()
}

/** Every string value inside a content file, with its path. */
export function strings(value: unknown, path: string): [string, string][] {
  if (typeof value === 'string') return [[path, value]]
  if (typeof value !== 'object' || value === null) return []
  return Object.entries(value).flatMap(([key, child]) => strings(child, `${path}.${key}`))
}

export function missingSiteValues(value: unknown, path = ''): string[] {
  if (value === null || (typeof value === 'string' && value.trim() === '')) {
    return [`content/site.json: ${path} is missing`]
  }
  if (typeof value !== 'object') return []
  return Object.entries(value).flatMap(([key, child]) => missingSiteValues(child, path ? `${path}.${key}` : key))
}

export function unapproved(entries: { id: string; approvedBy: string | null; approvedOn: string | null }[]): string[] {
  if (entries.length === 0) return ['content/approvals.json lists nothing']
  return entries
    .filter((entry) => !entry.approvedBy?.trim() || !entry.approvedOn?.trim())
    .map((entry) => `${entry.id} is not approved (content/approvals.json)`)
}

export function helplineProblems(entries: { id: string; lastChecked: string }[], today: Date): string[] {
  if (entries.length === 0) return ['content/helplines.json has no helplines']
  return entries.flatMap((entry) => {
    const checked = Date.parse(`${entry.lastChecked}T00:00:00Z`)
    if (Number.isNaN(checked)) return [`${entry.id}: lastChecked is not a date`]
    const days = Math.floor((today.getTime() - checked) / 86_400_000)
    if (days < 0) return [`${entry.id}: lastChecked is in the future`]
    return days > HELPLINE_MAX_AGE_DAYS ? [`${entry.id}: last checked ${days} days ago (limit ${HELPLINE_MAX_AGE_DAYS})`] : []
  })
}

/** Development and every build only warn about an old check (docs/AUTOBUILD.md). The release check fails. */
export function warnStaleHelplines(
  entries: { id: string; lastChecked: string }[],
  today: Date,
  warn: (message: string) => void = console.warn,
): void {
  const problems = helplineProblems(entries, today)
  if (problems.length === 0) return
  warn(`WARNING: check the helplines on their official sites, then update lastChecked in content/helplines.json:\n- ${problems.join('\n- ')}`)
}

export function imageProblems(
  files: string[],
  credits: { file: string; credit: string; licence: string; source: string }[],
): string[] {
  return files
    .filter((file) => {
      const entry = credits.find((c) => c.file === file)
      return !entry || [entry.credit, entry.licence, entry.source].some((v) => !v?.trim())
    })
    .map((file) => `public/${file} has no full credit in content/image-credits.json`)
}

export function waitlistProblems(setting: string | undefined, hasDatabase: boolean): string[] {
  return setting === 'on' && !hasDatabase ? ['The waitlist is set on (WAITLIST=on) without database settings'] : []
}
