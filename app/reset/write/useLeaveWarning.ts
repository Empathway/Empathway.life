'use client'

import { useEffect } from 'react'

/** Links that must never ask "Are you sure?": help (DESIGN.md 4.1) and Stop (4.7). */
const NEVER_ASK = 'a[href="/help"], a[href^="tel:"], a[href^="sms:"], a.tool-stop'

/**
 * Warns before leaving with words that are not kept (DESIGN.md 12.3), except on
 * the way to help or through Stop.
 */
export function useLeaveWarning(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return
    let free = 0
    const click = (event: MouseEvent) => {
      free = event.target instanceof Element && event.target.closest(NEVER_ASK) ? Date.now() : 0
    }
    const warn = (event: BeforeUnloadEvent) => {
      if (Date.now() - free > 1000) event.preventDefault()
    }
    document.addEventListener('click', click, true)
    window.addEventListener('beforeunload', warn)
    return () => {
      document.removeEventListener('click', click, true)
      window.removeEventListener('beforeunload', warn)
    }
  }, [unsaved])
}
