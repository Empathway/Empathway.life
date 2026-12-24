import { workerSource } from '@/lib/offline/worker'

export const dynamic = 'force-static'

/** GET /sw.js. SW_BUILD is set by scripts/build.ts, so every build installs afresh. */
export function GET() {
  return new Response(workerSource(process.env.SW_BUILD ?? 'dev'), {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
  })
}
