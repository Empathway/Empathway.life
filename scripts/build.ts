// next build, then the CSP hashes. Optional argument: public | preview.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { warnStaleHelplines } from '../lib/release/checks.ts'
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
