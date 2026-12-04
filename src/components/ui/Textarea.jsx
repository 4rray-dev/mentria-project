import { useId } from 'react'
import { cn } from '../../utils/cn.js'
import { Field } from './Field.jsx'
import { controlBase, controlBorder } from './styles.js'

/** Kullanım: <Textarea label="Mesajın" rows={5} hint="En az 50 karakter" /> */
export default function Textarea({
  id,
  label,
  hint,
  error,
  required = false,
  rows = 4,
  className,
  inputClassName,
  ...props
}) {
  const autoId = useId()
  const inputId = id ?? autoId

  return (
    <Field
      id={inputId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={className}
    >
      {(describedBy) => (
        <textarea
          id={inputId}
          rows={rows}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(controlBase, controlBorder(error), 'resize-y py-3', inputClassName)}
          {...props}
        />
      )}
    </Field>
  )
}
