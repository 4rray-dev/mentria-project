import { useId } from 'react'
import { cn } from '../../utils/cn.js'

/**
 * Aynı gruptaki seçeneklere aynı name verilir:
 * <Radio name="level" value="baslangic" label="Başlangıç" />
 */
export default function Radio({ id, label, className, ...props }) {
  const autoId = useId()
  const inputId = id ?? autoId

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <input
        id={inputId}
        type="radio"
        className="size-5 shrink-0 cursor-pointer accent-brand focus-ring disabled:cursor-not-allowed disabled:opacity-50"
        {...props}
      />
      {label && (
        <label htmlFor={inputId} className="cursor-pointer text-body text-ink">
          {label}
        </label>
      )}
    </div>
  )
}
