import { cn } from '../../utils/cn.js'

/**
 * Çip görünümlü seçim: içinde gerçek checkbox / radio olduğu için klavye ve ekran okuyucu ile çalışır.
 * <ChoiceChip type="checkbox" name="interests" value="Frontend" checked onChange={...}>Frontend</ChoiceChip>
 */
export default function ChoiceChip({
  type = 'checkbox',
  name,
  value,
  checked,
  disabled = false,
  onChange,
  children,
  ...props
}) {
  return (
    <label
      className={cn(
        'inline-flex min-h-11 cursor-pointer select-none items-center rounded-full border px-4 text-small font-bold transition-colors duration-150 ease-out',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
        checked
          ? 'border-ink bg-ink text-page'
          : 'border-line bg-surface text-ink hover:border-ink',
        disabled && 'cursor-not-allowed opacity-50 hover:border-line',
      )}
    >
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="sr-only"
        {...props}
      />
      {children}
    </label>
  )
}
