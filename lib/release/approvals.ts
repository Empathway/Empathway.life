import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { safetyListProblems, type SafetyData } from '../chat/safety.ts'
import { messageProblems } from './chat-messages.ts'

/**
 * Reads the reviewer's approvals from content/. Node only (build and release check).
 * Nothing here ever writes an approval.
 *
 * Expected shapes (step 11 and 12 follow these, or change this file and its tests):
 *   content/chat/safety.json  SafetyData in lib/chat/safety.ts
 *   tests/safety/reviewer/messages.json  ReviewerMessages in ./chat-messages.ts
 *   content/chat/*.json       an array of replies, or { "replies": [...] }, each with approvedBy
 */
export type Approval = { approved: boolean; problems: string[] }

const signed = (entry: unknown): boolean => {
  if (typeof entry !== 'object' || entry === null) return false
  const { approvedBy, approvedOn } = entry as { approvedBy?: unknown; approvedOn?: unknown }
  return [approvedBy, approvedOn].every((v) => typeof v === 'string' && v.trim() !== '')
}

/** The phrase lists and the reviewer's test messages. The release check always reports these. */
export function safetyApproval(root: string): Approval {
  const file = join(root, 'content', 'chat', 'safety.json')
  let lists: SafetyData | null = null
  let problems: string[]

  if (!existsSync(file)) {
    problems = ['content/chat/safety.json is missing (crisis phrase lists)']
  } else {
    try {
      const data: unknown = JSON.parse(readFileSync(file, 'utf8'))
      problems = safetyListProblems(data).map((problem) => `content/chat/safety.json ${problem}`)
      lists = data as SafetyData
    } catch {
      problems = ['content/chat/safety.json cannot be read']
    }
  }

  problems.push(...messageProblems(root, lists))
  return { approved: problems.length === 0, problems }
}

export function replyApproval(root: string): Approval {
  const dir = join(root, 'content', 'chat')
  const problems: string[] = []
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

/** Chat is published only when everything here passes. */
export function chatApproval(root: string): Approval {
  const problems = [...safetyApproval(root).problems, ...replyApproval(root).problems]
  return { approved: problems.length === 0, problems }
}
