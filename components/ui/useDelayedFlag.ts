'use client'

import { useEffect, useRef, useState } from 'react'

export const LOADING_DELAY_MS = 200
export const LOADING_MIN_MS = 400

/** DESIGN.md 15.3: wait 200 ms before showing loading, then keep it 400 ms, so it never flickers. */
export function useDelayedFlag(active: boolean, delay = LOADING_DELAY_MS, minimum = LOADING_MIN_MS): boolean {
  const [shown, setShown] = useState(false)
  const since = useRef(0)

  useEffect(() => {
    if (active === shown) return
    const wait = active ? delay : Math.max(0, since.current + minimum - Date.now())
    const timer = setTimeout(() => {
      if (active) since.current = Date.now()
      setShown(active)
    }, wait)
    return () => clearTimeout(timer)
  }, [active, shown, delay, minimum])

  return shown
}
