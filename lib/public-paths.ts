/**
 * The pages the sitemap lists: only those really open in the public version.
 * Never /chat while chat is off, a preview-only or `dev` page, /offline, /500,
 * /api, or a policy that still says it is not ready.
 */
export function publicPaths(options: {
  noindex: boolean
  chat: boolean
  /** Which of the policy pages show their words. */
  ready: { privacy: boolean; terms: boolean; accessibility: boolean }
  workshopSlugs: string[]
}): string[] {
  if (options.noindex) return []
  const { ready } = options
  return [
    '/',
    ...(options.chat ? ['/chat'] : []),
    '/reset',
    '/reset/breathe',
    '/reset/ground',
    '/reset/timer',
    '/reset/body-scan',
    '/reset/write',
    '/workshops',
    ...options.workshopSlugs.map((slug) => `/workshops/${slug}`),
    '/sessions',
    '/help',
    '/about',
    ...(ready.privacy ? ['/privacy'] : []),
    ...(ready.terms ? ['/terms'] : []),
    ...(ready.accessibility ? ['/accessibility'] : []),
  ]
}
