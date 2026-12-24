import type { NextConfig } from 'next'
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants'
import { readFileSync } from 'node:fs'
import { chatApproval } from './lib/release/approvals.ts'
import { warnStaleHelplines } from './lib/release/checks.ts'
import { contentSecurityPolicy, securityHeaders } from './lib/security-headers.ts'
import { hasDatabaseSettings, resolveFeatures, resolveSiteMode } from './lib/site-mode.ts'

export default function config(phase: string): NextConfig {
  const dev = phase === PHASE_DEVELOPMENT_SERVER
  if (dev) warnStaleHelplines(JSON.parse(readFileSync('content/helplines.json', 'utf8')), new Date())
  const mode = resolveSiteMode(process.env.SITE_MODE, process.env.VERCEL_ENV)
  const features = resolveFeatures({
    mode,
    chatApproved: chatApproval(process.cwd()).approved,
    waitlistSetting: process.env.WAITLIST,
    hasDatabase: hasDatabaseSettings(process.env),
  })

  return {
    // The two versions are built side by side. Vercel expects the default folder.
    distDir: mode === 'preview' && !process.env.VERCEL ? '.next-preview' : '.next',
    // Files named page.dev.tsx are routes in previews only.
    pageExtensions: features.devPages ? ['tsx', 'ts', 'dev.tsx'] : ['tsx', 'ts'],
    env: {
      NEXT_PUBLIC_SITE_MODE: mode,
      NEXT_PUBLIC_FEATURE_CHAT: features.chat ? 'on' : 'off',
      NEXT_PUBLIC_FEATURE_WAITLIST: features.waitlist ? 'on' : 'off',
    },
    poweredByHeader: false,
    // Pictures are plain <img> files. This closes /_next/image, which would
    // resize them on request for anyone, under a policy of its own.
    images: { unoptimized: true },
    // Stops `next dev` writing AGENTS.md into the repository; CLAUDE.md holds our rules.
    agentRules: false,
    turbopack: {
      root: process.cwd(),
      rules: { '*.css': { loaders: ['@tailwindcss/turbopack'] } },
    },
    async headers() {
      return [
        {
          source: '/:path*',
          headers: [
            { key: 'Content-Security-Policy', value: contentSecurityPolicy({ dev }) },
            ...securityHeaders,
            ...(features.noindex ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
          ],
        },
        {
          // Asked for again every time, so a new version is noticed at once.
          source: '/sw.js',
          headers: [{ key: 'Cache-Control', value: 'no-cache' }],
        },
        {
          source: '/fonts/:file*',
          headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
        },
      ]
    },
  }
}
