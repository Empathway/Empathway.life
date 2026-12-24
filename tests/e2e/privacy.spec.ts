/**
 * Step 17 security review: nothing a visitor types or picks leaves the browser.
 * The service worker is on, so that what it stores is searched too.
 */
import type { Page } from '@playwright/test'
import { words as home } from '../../components/home/content'
import frame from '../../content/reset/frame.json' with { type: 'json' }
import write from '../../content/reset/write.json' with { type: 'json' }
import { OFFLINE_PAGES } from '../../lib/offline/worker'
import { expect, test } from './fixtures'
import { onDevice, record, workerReady } from './traces'

test.use({ serviceWorkers: 'allow', reducedMotion: 'reduce' })

const MARK = 'zorblat-quince-7731'
const TYPED = `${MARK} made-up words about nothing`

const button = (page: Page, name: string) => page.getByRole('main').getByRole('button', { name, exact: true })
const filesOnly = (paths: string[]) => paths.filter((path) => !/^\/(_next\/static|fonts|logo|icons)\//.test(path)).sort()

test('words written in Write stay on the device, and only where asked', async ({ page, context }) => {
  const seen = record(context)
  await page.goto('/reset/write')
  await workerReady(page)
  await page.waitForLoadState('networkidle')
  const before = seen.requests.length

  const box = page.getByRole('main').getByRole('textbox', { name: write.label })
  await box.pressSequentially(TYPED)
  let left = await onDevice(page, context)
  expect(JSON.stringify(left)).not.toContain(MARK)

  await button(page, write.keep).click()
  await expect(page.getByRole('main').locator('.write-status')).toHaveText(write.kept)
  const download = page.waitForEvent('download')
  await button(page, write.saveFile).click()
  expect((await download).suggestedFilename()).toBe('note.txt')
  left = await onDevice(page, context)
  // The one place: the entry that "Keep on this device" writes.
  expect(left.local).toEqual({ writing: JSON.stringify({ v: 1, text: TYPED }) })
  expect(JSON.stringify({ ...left, local: {} })).not.toContain(MARK)
  expect(filesOnly(left.stored.map((entry) => entry.path))).toEqual([...OFFLINE_PAGES].sort())

  await button(page, write.delete).click()
  expect(JSON.stringify(await onDevice(page, context))).not.toContain(MARK)
  expect(seen.requests.slice(before).filter((request) => !/^GET blob:/.test(request))).toEqual([])

  // Leaving, and coming back: still nothing of it anywhere.
  await page.getByRole('main').getByRole('link', { name: frame.stop, exact: true }).click()
  await expect(page).toHaveURL(/\/reset#write$/)
  await page.goBack()
  await page.waitForLoadState('networkidle')
  expect(JSON.stringify(await onDevice(page, context))).not.toContain(MARK)
  expect(seen.requests.join('\n')).not.toContain(MARK)
  expect(seen.console.join('\n')).not.toContain(MARK)
})

test('choosing a mood on Home asks for nothing and keeps nothing', async ({ page, context }) => {
  const seen = record(context)
  await page.goto('/')
  await workerReady(page)
  await page.waitForLoadState('networkidle')
  const before = seen.requests.length

  for (const mood of home.mood.moods) {
    await page.locator('#mood').getByText(mood.word, { exact: true }).click()
    await expect(page.locator('#mood')).toContainText(mood.answer)
  }
  await page.waitForTimeout(500)

  const left = await onDevice(page, context)
  expect(seen.requests.slice(before)).toEqual([])
  expect(new URL(left.address).search).toBe('')
  expect(Object.keys(left.local)).toEqual([])
  expect(Object.keys(left.session).filter((key) => key !== 'intro-seen')).toEqual([])
  expect([left.databases, left.cookies, left.windowName]).toEqual([[], [], ''])
  expect(filesOnly(left.stored.map((entry) => entry.path))).toEqual([...OFFLINE_PAGES].sort())
  expect(seen.console).toEqual([])
})

test('using the other Reset tools, workshops and sessions sends and keeps nothing about the visitor', async ({ page, context }) => {
  const seen = record(context)
  await page.goto('/reset')
  await workerReady(page)

  for (const tool of ['breathe', 'ground', 'timer', 'body-scan']) {
    await page.goto(`/reset/${tool}`)
    await page.waitForLoadState('networkidle')
    const before = seen.requests.length
    // Start the tool, or move on a card, and pause where there is a pause.
    const go = page.getByRole('main').getByRole('button', { name: /^(Start|Next)$/ }).first()
    await go.click()
    await page.waitForTimeout(300)
    expect(seen.requests.slice(before), tool).toEqual([])
    const left = await onDevice(page, context)
    expect([left.local, left.session, left.databases, left.cookies], tool).toEqual([{}, {}, [], []])
    expect(new URL(left.address).search, tool).toBe('')
  }

  for (const path of ['/workshops', '/sessions']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const left = await onDevice(page, context)
    expect([left.local, left.session, left.databases, left.cookies], path).toEqual([{}, {}, [], []])
    expect(filesOnly(left.stored.map((entry) => entry.path))).toEqual([...OFFLINE_PAGES].sort())
  }
  expect(seen.requests.filter((request) => !request.startsWith('GET '))).toEqual([])
})
