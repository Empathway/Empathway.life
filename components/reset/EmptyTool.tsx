'use client'

import { Button } from '@/components/ui/Button'
import { ToolFrame } from './ToolFrame'
import { words, type ToolId } from './tools'

/**
 * A tool that is not built yet: its title and Stop, and no invented words.
 * `trial` (preview builds only) adds Next, which ends the empty exercise so that
 * the frame's question can be tried.
 */
export function EmptyTool({ tool, trial = false }: { tool: ToolId; trial?: boolean }) {
  return (
    <ToolFrame tool={tool}>
      {({ finish, stop }) => (
        <div className="tool-controls" data-empty-tool="">
          {trial && <Button onClick={finish}>{words.next}</Button>}
          {stop}
        </div>
      )}
    </ToolFrame>
  )
}
