/**
 * The Reset tools, in the order of the chooser. To add one, read "How to add a
 * Reset tool" in docs/BUILD-PROGRESS.md.
 */
import { pages, type PagePath } from '@/content/copy'
import frame from '@/content/reset/frame.json'
import list from '@/content/reset/tools.json'

/** The words of the chooser and of the frame around every tool. */
export const words = frame

export type ToolId = string

/** Where Stop goes: the chooser, at the row of the tool being left, which then has focus. */
export const stopHref = (id: ToolId) => `/reset#${id}`

export const toolPath = (id: ToolId) => `/reset/${id}` as PagePath

export const toolName = (id: ToolId) => pages[toolPath(id)].h1

export const tools = list.map((tool) => ({ ...tool, href: toolPath(tool.id), name: toolName(tool.id) }))
