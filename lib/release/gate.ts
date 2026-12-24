// What must be true before the public site is released, apart from the tests.
// Used by the release check (scripts/launch-check.ts) and by a production build
// (scripts/build.ts), so the two can never disagree.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { hasDatabaseSettings, resolveFeatures, type Features } from '../site-mode.ts'
import { matchingApproval, replyApproval, safetyApproval } from './approvals.ts'
import { helplineProblems, imageProblems, missingSiteValues, unapproved, waitlistProblems } from './checks.ts'
import { listFiles, scanText } from './text-scan.ts'

export type Section = [name: string, problems: string[]]

/** Reads the last public build in `.next` for the visible text, so build first. */
export function releaseSections(root: string, env: NodeJS.ProcessEnv): { sections: Section[]; features: Features } {
  const json = (file: string) => JSON.parse(readFileSync(join(root, file), 'utf8'))
  const safety = safetyApproval(root)
  const replies = replyApproval(root)
  const matching = matchingApproval(root)
  const features = resolveFeatures({
    mode: 'public',
    chatApproved: safety.approved && replies.approved && matching.approved,
    waitlistSetting: env.WAITLIST,
    hasDatabase: hasDatabaseSettings(env),
  })
  const images = listFiles(join(root, 'public')).filter((file) => /\.(avif|gif|jpe?g|png|svg|webp|ico)$/i.test(file))
  const sections: Section[] = [
    ['Team facts', missingSiteValues(json('content/site.json'))],
    ['Visible text', scanText(root)],
    ['Reviewer approval of exercises and help wording', unapproved(json('content/approvals.json'))],
    ['Chat safety check (docs/REVIEWER-CHAT-SAFETY.md)', safety.problems],
    ['Chat replies', [...replies.problems, ...matching.problems]],
    ['Helplines', helplineProblems(json('content/helplines.json'), new Date())],
    ['Image credits', imageProblems(images, json('content/image-credits.json'))],
    ['Waitlist', waitlistProblems(env.WAITLIST, hasDatabaseSettings(env))],
  ]
  return { sections, features }
}

/** Prints every section that has problems and returns how many there are. */
export function printSections(sections: Section[]): number {
  let count = 0
  for (const [name, problems] of sections) {
    if (problems.length === 0) continue
    count += problems.length
    console.log(`\n${name}`)
    for (const problem of problems) console.log(`- ${problem}`)
  }
  return count
}

/** Only the host's production deployment is held back. Every other build is for looking at. */
export const isProductionRelease = (env: Record<string, string | undefined>): boolean => env.VERCEL_ENV === 'production'
