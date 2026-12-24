import { afterEach, describe, expect, it, vi } from 'vitest'
import { hasDatabaseSettings, resolveFeatures, resolveSiteMode } from '../../lib/site-mode'

describe('site mode falls back to public', () => {
  it.each([undefined, '', 'Preview', 'PREVIEW', 'preview ', 'prod', 'true', '1'])('%j is public', (raw) => {
    expect(resolveSiteMode(raw)).toBe('public')
  })

  it('only the exact word turns the preview on', () => {
    expect(resolveSiteMode('preview')).toBe('preview')
  })

  it('a production deployment is public even if set to preview', () => {
    expect(resolveSiteMode('preview', 'production')).toBe('public')
  })

  it('is the preview version on a Vercel preview deployment with no SITE_MODE', () => {
    expect(resolveSiteMode(undefined, 'preview')).toBe('preview')
    expect(resolveSiteMode('', 'preview')).toBe('preview')
  })

  it('stays public when SITE_MODE says anything else, and always in production', () => {
    expect(resolveSiteMode('public', 'preview')).toBe('public')
    expect(resolveSiteMode('Preview', 'preview')).toBe('public')
    expect(resolveSiteMode(undefined, 'production')).toBe('public')
    expect(resolveSiteMode(undefined, 'development')).toBe('public')
    expect(resolveSiteMode(undefined, undefined)).toBe('public')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('with no settings, everything unapproved is off', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_MODE', undefined)
    vi.stubEnv('NEXT_PUBLIC_FEATURE_CHAT', undefined)
    vi.stubEnv('NEXT_PUBLIC_FEATURE_WAITLIST', undefined)
    vi.resetModules()
    const { siteMode, features } = await import('../../lib/site-mode')
    expect(siteMode).toBe('public')
    expect(Object.values(features)).not.toContain(true)
  })
})

describe('features', () => {
  const base = { mode: 'public' as const, chatApproved: false, waitlistSetting: undefined, hasDatabase: false }

  it('public shows only what is ready', () => {
    expect(resolveFeatures(base)).toEqual({
      previewBanner: false,
      noindex: false,
      devPages: false,
      chat: false,
      waitlist: false,
    })
    expect(resolveFeatures({ ...base, chatApproved: true }).chat).toBe(true)
  })

  it('preview shows everything, but never takes emails without a database', () => {
    expect(resolveFeatures({ ...base, mode: 'preview', waitlistSetting: 'on' })).toEqual({
      previewBanner: true,
      noindex: true,
      devPages: true,
      chat: true,
      waitlist: false,
    })
  })

  it('the waitlist needs both database settings and can be switched off', () => {
    expect(hasDatabaseSettings({ SUPABASE_URL: 'x' })).toBe(false)
    expect(hasDatabaseSettings({ SUPABASE_URL: 'x', SUPABASE_SERVICE_ROLE_KEY: ' ' })).toBe(false)
    expect(hasDatabaseSettings({ SUPABASE_URL: 'x', SUPABASE_SERVICE_ROLE_KEY: 'y' })).toBe(true)
    expect(resolveFeatures({ ...base, hasDatabase: true }).waitlist).toBe(true)
    expect(resolveFeatures({ ...base, hasDatabase: true, waitlistSetting: 'off' }).waitlist).toBe(false)
  })
})
