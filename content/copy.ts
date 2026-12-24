/**
 * Wording, copied from docs/CONTENT.md and DESIGN.md. Do not invent more.
 * Every URL in DESIGN.md 11.1 is listed here; tests walk this list.
 */
export type PageCopy = { h1: string; title: string; description?: string }

export const pages = {
  '/': {
    h1: 'A quiet place to land when everything feels loud.',
    title: 'Empathway: a quiet place to land',
    description: 'A calm space to write things down, take a breath, or find support. Free, with no sign-up.',
  },
  '/chat': {
    h1: 'Talk it through',
    title: 'Talk it through · Empathway',
    description: "Write what's on your mind. An automated helper replies gently. Nothing you write leaves your device.",
  },
  '/reset': {
    h1: 'What would help right now?',
    title: 'Reset: breathe, ground, rest · Empathway',
    description: 'Short, simple exercises for when everything feels loud. Free, with no sign-up.',
  },
  '/reset/breathe': { h1: 'Breathe', title: 'Breathe · Empathway' },
  '/reset/ground': { h1: 'Ground', title: 'Ground · Empathway' },
  '/reset/timer': { h1: 'Timer', title: 'Timer · Empathway' },
  '/reset/body-scan': { h1: 'Body scan', title: 'Body scan · Empathway' },
  '/reset/write': { h1: 'Write', title: 'Write · Empathway' },
  '/workshops': {
    h1: 'Workshops',
    title: 'Workshops · Empathway',
    description: 'Small group workshops from Empathway.',
  },
  '/sessions': {
    h1: 'Talking to a real person is coming.',
    title: 'Sessions waitlist · Empathway',
    description: "Leave your email and we'll write once when sessions with real people open.",
  },
  '/help': {
    h1: 'If you need help now',
    title: 'Get help now · Empathway',
    description: 'Free helplines you can call or text now, in Ireland and around the world.',
  },
  '/about': { h1: 'About Empathway', title: 'About · Empathway' },
  '/privacy': { h1: 'Privacy', title: 'Privacy · Empathway' },
  '/terms': { h1: 'Terms', title: 'Terms · Empathway' },
  '/accessibility': { h1: 'Accessibility', title: 'Accessibility · Empathway' },
  '/404': { h1: "This page has gone missing. It's not you.", title: 'Page not found · Empathway' },
  '/500': { h1: 'Something went wrong on our side.', title: 'Something went wrong · Empathway' },
} as const satisfies Record<string, PageCopy>

export type PagePath = keyof typeof pages

export const shared = {
  previewBanner: 'Preview, not open to the public',
} as const
