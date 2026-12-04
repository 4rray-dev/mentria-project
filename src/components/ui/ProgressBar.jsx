import { useId } from 'react'
import { cn } from '../../utils/cn.js'

const tones = {
  brand: 'bg-brand',
  success: 'bg-success',
  danger: 'bg-danger',
}

/**
 * İlerleme çubuğu. Yüzde metin olarak da yazılır (renk tek başına bilgi taşımaz).
 * <ProgressBar value={3} max={5} label="React portfolyosu" />
 */
export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  showValue = true,
  tone = 'brand',
  size = 'md',
  className,
}) {
  const labelId = useId()
  const clamped = Math.min(Math.max(value, 0), max)
  const percent = max > 0 ? Math.round((clamped / max) * 100) : 0

  return (
    <div className={cn('space-y-1.5', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-3 text-small">
          {label && (
            <span id={labelId} className="text-ink">
              {label}
            </span>
          )}
          {showValue && (
            <span className="ml-auto font-bold text-ink" aria-hidden="true">
              %{percent}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : 'İlerleme'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`%${percent}`}
        className={cn(
          'w-full overflow-hidden rounded-full bg-line',
          size === 'sm' ? 'h-1.5' : 'h-2.5',
        )}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-300 ease-out',
            tones[tone],
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
