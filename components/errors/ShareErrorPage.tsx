'use client'
import { ServerError } from './ServerError'

/**
 * Draws nothing. It is here for the size of every page: app/error.tsx and
 * app/global-error.tsx each load with every page, and Turbopack gave each its own
 * copy of the error page and its helplines. Imported by the layout as well, there
 * is one copy (about 3 KB compressed less on every page; tests/e2e/speed.spec.ts).
 */
export function ShareErrorPage({ show = false }: { show?: boolean }) {
  return show ? <ServerError /> : null
}
