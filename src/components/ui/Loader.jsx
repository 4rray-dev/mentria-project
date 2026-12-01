import { cn } from '../../utils/cn.js'

const sizes = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-10',
}

/** Dönen yükleniyor ikonu. Ekran okuyucu "Yükleniyor" der. <Loader showLabel /> */
export default function Loader({
  size = 'md',
  label = 'Yükleniyor',
  showLabel = false,
  className,
}) {
  return (
    <div role="status" className={cn('inline-flex items-center gap-2 text-muted', className)}>
      <svg
        className={cn('animate-spin', sizes[size])}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className={showLabel ? 'text-small' : 'sr-only'}>{label}</span>
    </div>
  )
}
