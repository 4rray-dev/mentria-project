import { Check } from 'lucide-react'
import { cn } from '../../utils/cn.js'

/**
 * Adım göstergesi: numaralı adımlar + "2 / 3 · İlgi alanların ve seviyen".
 * steps: [{ title, summary }] · current: 0'dan başlayan adım sırası
 */
export default function StepIndicator({ steps, current }) {
  return (
    <div className="space-y-3">
      <ol className="flex items-center gap-2">
        {steps.map((step, index) => {
          const done = index < current
          const active = index === current
          return (
            <li
              key={step.title}
              aria-current={active ? 'step' : undefined}
              className="flex flex-1 items-center gap-2"
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full text-small font-bold',
                  active && 'bg-brand text-on-brand',
                  done && 'bg-ink text-page',
                  !active && !done && 'border border-line text-muted',
                )}
              >
                {done ? <Check size={16} aria-hidden="true" /> : index + 1}
              </span>
              <span
                className={cn(
                  'hidden text-small sm:inline',
                  active ? 'font-bold text-ink' : 'text-muted',
                )}
              >
                {step.title}
              </span>
              {done && <span className="sr-only">(tamamlandı)</span>}
              {index < steps.length - 1 && (
                <span aria-hidden="true" className="h-px flex-1 bg-line" />
              )}
            </li>
          )
        })}
      </ol>
      <p className="text-small text-muted">
        {current + 1} / {steps.length} · {steps[current].summary}
      </p>
    </div>
  )
}
