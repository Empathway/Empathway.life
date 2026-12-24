// next build, then the CSP hashes. Optional argument: public | preview.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { resolveSiteMode } from '../lib/site-mode.ts'
import { addCspHashes } from './csp-hashes.ts'

const argument = process.argv[2]
if (argument) process.env.SITE_MODE = argument
const mode = resolveSiteMode(process.env.SITE_MODE, process.env.VERCEL_ENV)
const distDir = mode === 'preview' && !process.env.VERCEL ? '.next-preview' : '.next'

const next = createRequire(import.meta.url).resolve('next/dist/bin/next')
console.log(`Building the ${mode} version into ${distDir}`)
const result = spawnSync(process.execPath, [next, 'build'], { stdio: 'inherit', env: process.env })
if (result.status !== 0) process.exit(result.status ?? 1)
addCspHashes(distDir)
