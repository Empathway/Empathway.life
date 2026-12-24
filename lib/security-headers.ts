/**
 * DESIGN.md 17.2. Pages are static, so no nonce: after `next build`,
 * scripts/csp-hashes.ts adds the sha256 hash of every inline script of each
 * page to that page's script-src. Without that step scripts are blocked.
 */
export function contentSecurityPolicy(options: { scriptHashes?: string[]; dev?: boolean } = {}): string {
  const script = ["'self'", ...(options.scriptHashes ?? []).map((hash) => `'${hash}'`)]
  // The development server needs both. Production never gets them.
  if (options.dev) script.push("'unsafe-inline'", "'unsafe-eval'")
  return [
    "default-src 'self'",
    `script-src ${script.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data:",
    "media-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(options.dev ? [] : ['upgrade-insecure-requests']),
  ].join('; ')
}

export const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]
