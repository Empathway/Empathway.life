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

/** Menu names, DESIGN.md 11.1. */
const names = {
  home: 'Home',
  chat: 'Talk',
  reset: 'Reset',
  workshops: 'Workshops',
  sessions: 'Sessions',
  about: 'About',
  privacy: 'Privacy',
  terms: 'Terms',
  accessibility: 'Accessibility',
} as const

export const shared = {
  previewBanner: 'Preview, not open to the public',
  names,
  header: {
    skip: 'Skip to content',
    helpNow: 'Get help now',
    menu: 'Menu',
    close: 'Close',
    wordmark: 'Empathway',
    homeLabel: 'Empathway home',
  },
  footer: {
    reduceMovement: 'Reduce movement:',
    on: 'on',
    off: 'off',
    disclaimer: 'Empathway is a support space, not a replacement for professional care.',
    note: 'you made it to the bottom. that counts.',
  },
  /** DESIGN.md 4.6 and prototype/home.html. Numbers are added from content/helplines.json. */
  crisis: {
    panelHeading: "If you're in danger or thinking about ending your life",
    panelLead: 'Please reach out now.',
    card: "It sounds like you're carrying something really heavy. You deserve a real person right now.",
    danger: 'In immediate danger? Call',
    or: 'or',
    moreWays: 'More ways to get help',
    /** The one-line card, PAGE-LAYOUTS.md 4. */
    needPerson: 'Need a person?',
    more: 'More',
    /** What the helper says after the card, DESIGN.md 4.6. */
    reply: "I'm an automated helper, so I can't keep you safe by myself. A person can. You can keep writing here too, if it helps while you reach out.",
  },
  /** DESIGN.md 4.3, CONTENT.md 2 and PAGE-LAYOUTS.md 3. */
  help: {
    emergency: 'If you or someone else is in immediate danger, call',
    or: 'or',
    call: 'Call',
    computer: 'Calling may not work from this device. The numbers are written out so you can use your phone.',
    lines: 'Talk to a person, day or night',
    number: 'Number:',
    email: 'Email',
    checked: 'Checked',
    otherCountry: 'Another country?',
    otherLink: 'Find a helpline in your country',
    otherUrl: 'https://findahelpline.com',
    otherAfter: 'on findahelpline.com. It lists helplines in over 175 countries and is run by ThroughLine.',
    waitHeading: 'While you wait',
    wait: "You don't need to know what to say. 'I'm not okay' is enough.",
    worriedHeading: 'Worried about someone else?',
    worried: 'Ask them directly how they are. Stay with them if you can. Offer to call for help together.',
    worriedDanger: 'If they are in immediate danger, call',
    breathe: 'Breathe with me while I decide',
  },
} as const
