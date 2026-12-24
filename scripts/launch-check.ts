// The release check (docs/AUTOBUILD.md). It is meant to fail until people supply what is missing.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { matchingApproval, replyApproval, safetyApproval } from '../lib/release/approvals.ts'
import { helplineProblems, imageProblems, missingSiteValues, unapproved, waitlistProblems } from '../lib/release/checks.ts'
import { listFiles, scanText } from '../lib/release/text-scan.ts'
import { hasDatabaseSettings, resolveFeatures } from '../lib/site-mode.ts'

const root = process.cwd()
const json = (file: string) => JSON.parse(readFileSync(join(root, file), 'utf8'))
const env: NodeJS.ProcessEnv = { ...process.env, SITE_MODE: 'public' }

// Tests first: they also build the public version that the text check reads.
const failedTests: string[] = []
for (const script of ['typecheck', 'test', 'test:e2e']) {
  const run = spawnSync('npm', ['run', script], { stdio: 'inherit', env, shell: process.platform === 'win32' })
  if (run.status !== 0) failedTests.push(`npm run ${script} failed`)
}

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

const sections: [string, string[]][] = [
  ['Team facts', missingSiteValues(json('content/site.json'))],
  ['Visible text', scanText(root)],
  ['Reviewer approval of exercises and help wording', unapproved(json('content/approvals.json'))],
  ['Chat safety check (docs/REVIEWER-CHAT-SAFETY.md)', safety.problems],
  ['Chat replies', [...replies.problems, ...matching.problems]],
  ['Helplines', helplineProblems(json('content/helplines.json'), new Date())],
  ['Image credits', imageProblems(images, json('content/image-credits.json'))],
  ['Waitlist', waitlistProblems(env.WAITLIST, hasDatabaseSettings(env))],
  ['Tests', failedTests],
]

console.log('\nRelease check')
if (!features.chat) console.log(`Chat is off in the public version.`)
if (!features.waitlist) console.log('The waitlist is off (no database settings).')
let count = 0
for (const [name, problems] of sections) {
  if (problems.length === 0) continue
  count += problems.length
  console.log(`\n${name}`)
  for (const problem of problems) console.log(`- ${problem}`)
}
console.log(count === 0 ? '\nPassed.' : `\nFailed: ${count} problems. Do not release.`)
process.exit(count === 0 ? 0 : 1)
