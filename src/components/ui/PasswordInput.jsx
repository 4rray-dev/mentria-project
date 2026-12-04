import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import { cn } from '../../utils/cn.js'
import { Field } from './Field.jsx'
import { controlBase, controlBorder, controlSizes } from './styles.js'

/**
 * Şifre alanı: sağdaki göz butonuyla şifre gösterilir / gizlenir.
 * Input ile aynı kullanım: <PasswordInput label="Şifre" autoComplete="current-password" ... />
 * size: 'sm' | 'md' | 'lg'
 */
export default function PasswordInput({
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
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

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
          <input
            id={inputId}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              controlBase,
              controlBorder(error),
              controlSizes[size],
              // Edge'in kendi göz ikonu gizlenir; tek göz butonu bizimki
              'pr-12 [&::-ms-reveal]:hidden',
              inputClassName,
            )}
            {...props}
            type={visible ? 'text' : 'password'}
          />
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? 'Şifreyi gizle' : 'Şifreyi göster'}
            aria-controls={inputId}
            disabled={props.disabled}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-page hover:text-ink focus-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </Field>
  )
}
