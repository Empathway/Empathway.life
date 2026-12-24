/** Words of the lost, server error and offline pages. Headings for /404 and /500 are in ./copy.ts. */
export const errorWords = {
  /** CONTENT.md 1 and prototype/pages.html. */
  home: 'Go home',
  breathe: 'Take a breath',
  /** DESIGN.md 14.2, split after the first sentence. The service worker (lib/offline/) makes "Reset still works" true. */
  offlineTitle: "You're offline · Empathway",
  offlineHeading: "You're offline.",
  offlineLead: 'Reset still works, and so do these numbers:',
} as const
