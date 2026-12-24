'use client'

import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

/**
 * <html data-motion="reduce|full">, set by the "Reduce movement" switch, wins.
 * Without it, the device setting decides.
 */
export function reducedMotionNow(): boolean {
  const chosen = document.documentElement.dataset.motion
  return chosen ? chosen === 'reduce' : window.matchMedia(QUERY).matches
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributeFilter: ['data-motion'] })
  return () => {
    media.removeEventListener('change', onChange)
    observer.disconnect()
  }
}

/** Follows the setting while the page is open (DESIGN.md 10.4). False on the server. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, reducedMotionNow, () => false)
}
