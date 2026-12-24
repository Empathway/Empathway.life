/**
 * Everything a page could have left behind or sent, as one text to search
 * (DESIGN.md 16: nothing a visitor writes is sent, stored or logged).
 */
import type { BrowserContext, Page } from '@playwright/test'

/** Starts recording. Call before the first visit. */
export function record(context: BrowserContext) {
  const requests: string[] = []
  const console_: string[] = []
  // Includes the service worker's own requests.
  context.on('request', (request) => requests.push(`${request.method()} ${request.url()} ${JSON.stringify(request.headers())} ${request.postData() ?? ''}`))
  context.on('console', (message) => console_.push(message.text()))
  return { requests, console: console_ }
}

export async function onDevice(page: Page, context: BrowserContext) {
  const inPage = await page.evaluate(async () => {
    const stored: { path: string; text: string }[] = []
    for (const name of await caches.keys()) {
      const cache = await caches.open(name)
      for (const request of await cache.keys()) {
        const response = (await cache.match(request))!
        stored.push({ path: request.url.slice(location.origin.length), text: `${request.url} ${JSON.stringify([...response.headers])} ${await response.text()}` })
      }
    }
    return {
      local: { ...localStorage } as Record<string, string>,
      session: { ...sessionStorage } as Record<string, string>,
      databases: (await indexedDB.databases()).map((database) => database.name),
      stored,
      address: location.href,
      history: JSON.stringify(history.state),
      windowName: window.name,
      title: document.title,
      documentCookie: document.cookie,
    }
  })
  return { ...inPage, cookies: await context.cookies() }
}

/** The service worker is installed, has stored everything and controls the page. */
export async function workerReady(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) {
      await new Promise((done) => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true }))
    }
  })
}
