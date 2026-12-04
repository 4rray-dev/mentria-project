import { useId } from 'react'
import { cn } from '../../utils/cn.js'
import { Field } from './Field.jsx'
import { controlBase, controlBorder, controlSizes } from './styles.js'

/**
 * Kullanım: <Input label="E-posta" type="email" hint="..." error="..." required />
 * size: 'sm' | 'md' | 'lg'
 */
export default function Input({
  id,
  label,
  hint,
  error,
  required = false,
  size = 'md',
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
        <input
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(controlBase, controlBorder(error), controlSizes[size], inputClassName)}
          {...props}
        />
      )}
    </Field>
  )
}
