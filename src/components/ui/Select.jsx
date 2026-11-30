import { useId } from 'react'
import { cn } from '../../utils/cn.js'
import { Field } from './Field.jsx'
import { controlBase, controlBorder, controlSizes } from './styles.js'

/**
 * Kullanım:
 * <Select label="Uzmanlık" placeholder="Seçiniz" options={[{ value: 'react', label: 'React' }]} />
 * options yerine <option> elemanları children olarak da verilebilir.
 */
export default function Select({
  id,
  label,
  hint,
  error,
  required = false,
  size = 'md',
  options,
  placeholder,
  className,
  inputClassName,
  children,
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
        <div className="relative">
          <select
            id={inputId}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              controlBase,
              controlBorder(error),
              controlSizes[size],
              'cursor-pointer appearance-none pr-10',
              inputClassName,
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options
              ? options.map((option) => (
                  <option key={option.value} value={option.value} disabled={option.disabled}>
                    {option.label}
                  </option>
                ))
              : children}
          </select>
          <svg
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 7.5 10 12.5 15 7.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </Field>
  )
}
