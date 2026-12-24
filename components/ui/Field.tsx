'use client'

import { useId, useState, type ChangeEvent, type FocusEvent, type InputHTMLAttributes, type Ref, type TextareaHTMLAttributes } from 'react'
import { Doodle } from '@/components/paper/Doodle'
import { fieldWiring } from './fieldWiring'

type Props = Omit<InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement>, 'type'> & {
  label: React.ReactNode
  hint?: React.ReactNode
  /** An error from outside, for example after sending. */
  error?: string
  success?: string
  /** Says what is wrong with a value, or nothing. Runs when the person leaves the field. */
  validate?: (value: string) => string | undefined
  type?: 'text' | 'email' | 'textarea' | 'checkbox'
  optional?: boolean
  ref?: Ref<HTMLInputElement & HTMLTextAreaElement>
}

export function Field({ label, hint, error, success, validate, type = 'text', optional, id: given, onBlur, onChange, className = '', ...rest }: Props) {
  const made = useId()
  const id = given ?? made
  const [found, setFound] = useState<string>()
  // What the field found on leaving is about the words in it now, so it comes first.
  const shown = found ?? error
  const { hintId, errorId, successId, describedBy, invalid } = fieldWiring(id, { hint, error: shown, success })
  const checkbox = type === 'checkbox'

  const shared = {
    ...rest,
    id,
    'aria-describedby': describedBy,
    'aria-invalid': invalid,
    onBlur(event: FocusEvent<HTMLInputElement & HTMLTextAreaElement>) {
      const input = event.currentTarget
      // Trim single-line answers. Long writing is left exactly as written.
      if (type === 'text' || type === 'email') {
        const trimmed = input.value.trim()
        if (trimmed !== input.value) input.value = trimmed
      }
      // Leaving an untouched empty field is not a mistake yet.
      if (validate && !checkbox) setFound(input.value ? validate(input.value) : undefined)
      onBlur?.(event)
    },
    onChange(event: ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) {
      // Never complain while typing, but drop the error as soon as it is fixed.
      if (found && validate) setFound(validate(event.currentTarget.value.trim()) ? found : undefined)
      onChange?.(event)
    },
  }

  const labelEl = (
    <label htmlFor={id} className="field-label">
      {label}
      {optional && <span className="field-optional"> (optional)</span>}
    </label>
  )

  return (
    <div className={`field${checkbox ? ' field-check' : ''}${shown ? ' has-error' : ''} ${className}`}>
      {checkbox ? (
        <span className="check-row">
          <span className="check-box">
            <input {...shared} type="checkbox" />
            <Doodle name="check" size={26} className="check-tick" />
          </span>
          {labelEl}
        </span>
      ) : (
        <>
          {labelEl}
          {type === 'textarea' ? (
            <textarea rows={5} {...shared} className="field-input" />
          ) : (
            <input
              {...shared}
              type={type}
              className="field-input"
              {...(type === 'email' && { inputMode: 'email', autoComplete: rest.autoComplete ?? 'email', spellCheck: false, autoCapitalize: 'none' })}
            />
          )}
        </>
      )}
      {shown && (
        <p id={errorId} className="field-message field-error">
          <Doodle name="warning" size={20} />
          <span>{shown}</span>
        </p>
      )}
      {successId && (
        <p id={successId} className="field-message field-success">
          <Doodle name="check" size={20} className="draw-tick" />
          <span>{success}</span>
        </p>
      )}
      {hint && (
        <p id={hintId} className="field-message field-hint">
          {hint}
        </p>
      )}
    </div>
  )
}
