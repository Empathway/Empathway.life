import { test as base, expect } from '@playwright/test'

/**
 * Every browser test imports `test` from here. It fails the test on any request
 * that leaves our origin, any Content-Security-Policy violation and any script error.
 */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ context, baseURL }, use) => {
      const origin = new URL(baseURL!).origin
      const problems: string[] = []
      context.on('request', (request) => {
        const url = new URL(request.url())
        if (url.protocol === 'data:' || url.protocol === 'blob:') return
        if (url.origin !== origin) problems.push(`outside request: ${request.url()}`)
      })
      context.on('console', (message) => {
        const text = message.text()
        // The 404 and 500 pages report their own status. Every test asserts the status it expects.
        if (message.type() === 'error' && !/status of (404|500)/.test(text)) problems.push(`console: ${text}`)
      })
      context.on('weberror', (error) => problems.push(`page error: ${error.error().message}`))
      await use()
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
