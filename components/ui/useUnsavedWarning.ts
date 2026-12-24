'use client'

import { useEffect } from 'react'

/** DESIGN.md 15.2: warn before leaving with unsaved writing. Covers closing, reloading and outside links. */
export function useUnsavedWarning(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])
}
