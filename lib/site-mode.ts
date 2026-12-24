/**
 * The one switch for the two versions of the site (docs/AUTOBUILD.md).
 * Input: SITE_MODE=preview at build time, or a Vercel preview deployment with no
 * SITE_MODE. Anything else is the public version.
 * next.config.ts turns it into the NEXT_PUBLIC_ values read here, so server and
 * client code agree. Pages and components read `siteMode` and `features` only.
 */
export type SiteMode = 'public' | 'preview'

export type Features = {
  /** The line "Preview, not open to the public" at the top of every page. */
  previewBanner: boolean
  /** Hide from search engines. */
  noindex: boolean
  /** Internal pages such as /dev/materials (files named page.dev.tsx). */
  devPages: boolean
  /** Talk, everywhere it appears. Public: only once replies and phrase lists are approved. */
  chat: boolean
  /** The waitlist form. Off: show "The waitlist isn't open yet." */
  waitlist: boolean
}

/**
 * A production deployment is always public. Otherwise the exact word "preview"
 * gives the preview version. With no SITE_MODE at all, a Vercel preview
 * deployment (any branch but the production one) is the preview version too, so
 * a branch address never shows the public site by a forgotten setting.
 */
export function resolveSiteMode(raw: string | undefined, vercelEnv?: string): SiteMode {
  if (vercelEnv === 'production') return 'public'
  if (raw === 'preview') return 'preview'
  return !raw && vercelEnv === 'preview' ? 'preview' : 'public'
}

export function resolveFeatures(input: {
  mode: SiteMode
  chatApproved: boolean
  waitlistSetting: string | undefined
  hasDatabase: boolean
}): Features {
  const preview = input.mode === 'preview'
  return {
    previewBanner: preview,
    noindex: preview,
    devPages: preview,
    chat: preview || input.chatApproved,
    // Never on without a database: an email that cannot be saved must not be taken.
    waitlist: input.hasDatabase && input.waitlistSetting !== 'off',
  }
}

/** Server-only settings that must both be present before the waitlist can save. */
export const DATABASE_SETTINGS = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'] as const

export function hasDatabaseSettings(env: Record<string, string | undefined>): boolean {
  return DATABASE_SETTINGS.every((name) => Boolean(env[name]?.trim()))
}

// Each process.env name is written out in full so that Next.js can inline it.
export const siteMode: SiteMode = resolveSiteMode(process.env.NEXT_PUBLIC_SITE_MODE)

export const features: Features = {
  previewBanner: siteMode === 'preview',
  noindex: siteMode === 'preview',
  devPages: siteMode === 'preview',
  chat: siteMode === 'preview' || process.env.NEXT_PUBLIC_FEATURE_CHAT === 'on',
  waitlist: process.env.NEXT_PUBLIC_FEATURE_WAITLIST === 'on',
}
