// The release check (docs/AUTOBUILD.md). It is meant to fail until people supply what is missing.
import { spawnSync } from 'node:child_process'
import { printSections, releaseSections, type Section } from '../lib/release/gate.ts'

const root = process.cwd()
const env: NodeJS.ProcessEnv = { ...process.env, SITE_MODE: 'public' }

// Tests first: they also build the public version that the text check reads.
const failedTests: string[] = []
for (const script of ['typecheck', 'test', 'test:e2e']) {
  const run = spawnSync('npm', ['run', script], { stdio: 'inherit', env, shell: process.platform === 'win32' })
  if (run.status !== 0) failedTests.push(`npm run ${script} failed`)
}

const { sections: content, features } = releaseSections(root, env)
const sections: Section[] = [...content, ['Tests', failedTests]]

console.log('\nRelease check')
if (!features.chat) console.log(`Chat is off in the public version.`)
if (!features.waitlist) console.log('The waitlist is off (no database settings).')
const count = printSections(sections)
console.log(count === 0 ? '\nPassed.' : `\nFailed: ${count} problems. Do not release.`)
process.exit(count === 0 ? 0 : 1)
