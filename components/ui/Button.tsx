'use client'

import Link from 'next/link'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from 'react'
import { Doodle } from '@/components/paper/Doodle'
import { useDelayedFlag } from './useDelayedFlag'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: 'primary' | 'secondary' | 'text'
  loading?: boolean
  /** The "…ing" words, for example "Joining…". */
  loadingLabel?: string
  success?: boolean
  successLabel?: string
  /** A hand-drawn icon, always beside the words. */
  icon?: ReactNode
  /** An arrow that moves on hover, for text links that go somewhere. */
  arrow?: boolean
  /** Renders a link that looks like a button. */
  href?: string
  ref?: Ref<HTMLButtonElement>
}

export function Button({
  kind = 'primary',
  loading = false,
  loadingLabel,
  success = false,
  successLabel,
  icon,
  arrow = false,
  href,
  className = '',
  type = 'button',
  onClick,
  children,
  ...rest
}: Props) {
  const busy = useDelayedFlag(loading)
  const face = busy ? 'loading' : success ? 'success' : 'idle'
  const classes = `btn btn-${kind} ${className}`

  const idle = (
    <>
      {icon}
      {children}
      {arrow && (
        <span aria-hidden="true" className="arrow">
          →
        </span>
      )}
    </>
  )

  if (href !== undefined) {
    return (
      <Link {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} href={href} className={classes} onClick={onClick as unknown as AnchorHTMLAttributes<HTMLAnchorElement>['onClick']}>
        {idle}
      </Link>
    )
  }

  // Every face is stacked in one cell, so the width never changes. Only one can be seen or read.
  const faces: [typeof face, ReactNode][] = [['idle', idle]]
  if (loadingLabel) {
    faces.push(['loading', <>{loadingLabel} <Doodle name="scribble" size={30} className="btn-scribble" /></>])
  }
  if (successLabel) {
    faces.push(['success', <><Doodle name="check" size={20} className="draw-tick" /> {successLabel}</>])
  }
  const current = faces.some(([name]) => name === face) ? face : 'idle'

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      // Not `disabled`: the button keeps focus while it works.
      aria-disabled={loading || rest['aria-disabled'] || undefined}
      aria-busy={busy || undefined}
      data-face={current}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        if (loading) event.preventDefault()
        else onClick?.(event)
      }}
    >
      {faces.map(([name, content]) => (
        <span key={name} className="btn-face" data-shown={name === current}>
          {content}
        </span>
      ))}
    </button>
  )
}
