import { useId } from 'react'
import { cn } from '../../utils/cn.js'
import { FieldError, FieldHint } from './Field.jsx'

/** Kullanım: <Checkbox label="Bildirimleri aç" defaultChecked /> */
export default function Checkbox({ id, label, hint, error, className, ...props }) {
  const autoId = useId()
  const inputId = id ?? autoId
  const hintId = hint && !error ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-start gap-3">
        <input
          id={inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-brand focus-ring disabled:cursor-not-allowed disabled:opacity-50"
          {...props}
        />
        {label && (
          <label htmlFor={inputId} className="cursor-pointer text-body text-ink">
            {label}
          </label>
        )}
      </div>
      {hintId && (
        <FieldHint id={hintId} className="pl-8">
          {hint}
        </FieldHint>
      )}
      {errorId && (
        <FieldError id={errorId} className="pl-8">
          {error}
        </FieldError>
      )}
    </div>
  )
}
