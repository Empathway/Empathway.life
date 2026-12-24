// Production server with the security headers. Argument: public (default) | preview.
// Extra arguments go to next start, for example: npm run start:preview -- -p 4400
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'

const [first, ...rest] = process.argv.slice(2)
const named = first === 'public' || first === 'preview'
if (named) process.env.SITE_MODE = first
const extra = named || first === undefined ? rest : [first, ...rest]

const next = createRequire(import.meta.url).resolve('next/dist/bin/next')
const server = spawn(process.execPath, [next, 'start', ...extra], { stdio: 'inherit', env: process.env })
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => server.kill(signal))
server.on('exit', (code) => process.exit(code ?? 0))
