import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Reads the reviewer's approvals from content/. Node only (build and release check).
 * Nothing here ever writes an approval.
 *
 * Expected shapes (step 11 and 12 follow these, or change this file and its tests):
 *   content/chat/safety.json  { "approvedBy": string | null, "approvedOn": string | null, ... }
 *   content/chat/*.json       an array of replies, or { "replies": [...] }, each with approvedBy
 */
export type Approval = { approved: boolean; problems: string[] }

const signed = (entry: unknown): boolean => {
  if (typeof entry !== 'object' || entry === null) return false
  const { approvedBy, approvedOn } = entry as { approvedBy?: unknown; approvedOn?: unknown }
  return [approvedBy, approvedOn].every((v) => typeof v === 'string' && v.trim() !== '')
}

export function chatApproval(root: string): Approval {
  const dir = join(root, 'content', 'chat')
  const problems: string[] = []
  const safety = join(dir, 'safety.json')

  if (!existsSync(safety)) {
    problems.push('content/chat/safety.json is missing (crisis phrase lists)')
  } else {
    const text = readFileSync(safety, 'utf8')
    if (!signed(JSON.parse(text))) problems.push('content/chat/safety.json is not approved')
    if (text.includes('test-level-')) problems.push('content/chat/safety.json still holds made-up test words')
  }

  const files = existsSync(dir)
    ? readdirSync(dir).filter((name) => name.endsWith('.json') && name !== 'safety.json')
    : []
  if (files.length === 0) problems.push('content/chat/ has no reply files')
  for (const name of files) {
    const data: unknown = JSON.parse(readFileSync(join(dir, name), 'utf8'))
    const replies: unknown = Array.isArray(data) ? data : (data as { replies?: unknown }).replies
    if (!Array.isArray(replies) || replies.length === 0) {
      problems.push(`content/chat/${name} holds no replies`)
      continue
    }
    const unsigned = replies.filter((reply) => !signed(reply)).length
    if (unsigned > 0) problems.push(`content/chat/${name}: ${unsigned} replies are not approved`)
  }

  return { approved: problems.length === 0, problems }
}
