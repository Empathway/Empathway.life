import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { pages } from '../../content/copy'
import list from '../../content/reset/tools.json'

const folders = readdirSync(join(import.meta.dirname, '../../app/reset'), { withFileTypes: true })
  // frame-demo is the preview-only test page of the frame, not a tool.
  .filter((entry) => entry.isDirectory() && entry.name !== 'frame-demo')
  .map((entry) => entry.name)

it('every Reset tool has its folder, its entry in the list and its heading', () => {
  expect(list.map((tool) => tool.id).sort()).toEqual(folders.sort())
  for (const tool of list) {
    expect(existsSync(join(import.meta.dirname, '../../app/reset', tool.id, 'page.tsx'))).toBe(true)
    expect(Object.keys(pages)).toContain(`/reset/${tool.id}`)
  }
})
