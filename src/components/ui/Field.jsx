import { cn } from '../../utils/cn.js'

export function Label({ htmlFor, required = false, className, children, ...props }) {
  return (
    <label htmlFor={htmlFor} className={cn('text-small text-ink', className)} {...props}>
      {children}
      {required && (
        <span className="ml-0.5 text-danger" aria-hidden="true">
          *
        </span>
      )}
    </label>
  )
}

export function FieldHint({ id, className, children }) {
  if (!children) return null
  return (
    <p id={id} className={cn('text-small text-muted', className)}>
      {children}
    </p>
  )
}

export function FieldError({ id, className, children }) {
  if (!children) return null
  return (
    <p id={id} className={cn('text-small text-danger', className)}>
      {children}
    </p>
  )
}

/**
 * Etiket + alan + yardım metni + hata mesajı iskeleti.
 * children bir fonksiyondur ve alana bağlanacak aria-describedby değerini alır.
 */
export function Field({ id, label, required, hint, error, className, children }) {
  const hintId = hint && !error ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      {children(describedBy)}
      {hintId && <FieldHint id={hintId}>{hint}</FieldHint>}
      {errorId && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}
