import { cn } from '../../utils/cn.js'

const variants = {
  primary: 'bg-brand text-on-brand hover:brightness-95',
  secondary: 'bg-ink text-page hover:opacity-90',
  ghost: 'bg-transparent text-ink hover:bg-sand',
  danger: 'bg-danger text-page hover:opacity-90',
}

const sizes = {
  sm: 'h-9 px-4 text-small',
  md: 'h-11 px-6 text-body',
  lg: 'h-13 px-8 text-body',
}

function Spinner() {
  return (
    <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Kullanım: <Button variant="primary" size="md" loading={saving}>Kaydet</Button>
 * variant: 'primary' | 'secondary' | 'ghost' | 'danger' · size: 'sm' | 'md' | 'lg'
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  type = 'button',
  className,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,color,opacity,filter] duration-150 ease-out select-none focus-ring disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  )
}
