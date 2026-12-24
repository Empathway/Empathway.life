// next build, then the CSP hashes. Optional argument: public | preview.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { warnStaleHelplines } from '../lib/release/checks.ts'
import { isProductionRelease, printSections, releaseSections } from '../lib/release/gate.ts'
import { resolveSiteMode } from '../lib/site-mode.ts'
import { addCspHashes } from './csp-hashes.ts'

const argument = process.argv[2]
if (argument) process.env.SITE_MODE = argument
const mode = resolveSiteMode(process.env.SITE_MODE, process.env.VERCEL_ENV)
const distDir = mode === 'preview' && !process.env.VERCEL ? '.next-preview' : '.next'

// Read by app/sw.js/route.ts: a new build is a new service worker.
process.env.SW_BUILD ||= process.env.VERCEL_GIT_COMMIT_SHA || Date.now().toString(36)

warnStaleHelplines(JSON.parse(readFileSync('content/helplines.json', 'utf8')), new Date())

const next = createRequire(import.meta.url).resolve('next/dist/bin/next')
console.log(`Building the ${mode} version into ${distDir}`)
const result = spawnSync(process.execPath, [next, 'build'], { stdio: 'inherit', env: process.env })
if (result.status !== 0) process.exit(result.status ?? 1)
addCspHashes(distDir)

// A production deployment is the public site. It is not made while the release
// check's facts and approvals are missing: the build stops here, so the host
// publishes nothing. Preview deployments and builds on a computer are not held back.
if (isProductionRelease(process.env)) {
  const { sections } = releaseSections(process.cwd(), process.env)
  console.log('\nRelease check for this production build (docs/LAUNCH.md)')
  const count = printSections(sections)
  if (count > 0) {
    console.log(`\nStopped: ${count} problems. Nothing is published. This is meant to happen until they are fixed.`)
    process.exit(1)
  }
  console.log('\nPassed.')
}
