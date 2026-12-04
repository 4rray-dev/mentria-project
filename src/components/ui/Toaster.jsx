import { dismissToast, useToasts } from '../../hooks/useToast.js'
import { cn } from '../../utils/cn.js'
import { CloseIcon } from './icons.jsx'

const types = {
  success: { dot: 'bg-success', label: 'Başarılı' },
  error: { dot: 'bg-danger', label: 'Hata' },
  warning: { dot: 'bg-warning', label: 'Uyarı' },
  info: { dot: 'bg-brand', label: 'Bilgi' },
}

/** Uygulamada bir kez kullanılır (src/main.jsx). Bildirim göstermek için: toast.success('...') */
export default function Toaster() {
  const items = useToasts()

  return (
    <section
      aria-label="Bildirimler"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 sm:items-end"
    >
      {items.map((item) => {
        const type = types[item.type] ?? types.info
        return (
          <div
            key={item.id}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-card border border-line bg-surface p-4 text-ink shadow-soft dark:shadow-none"
          >
            <span
              className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', type.dot)}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="sr-only">{type.label}:</p>
              {item.title && <p className="font-bold">{item.title}</p>}
              <p>{item.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Bildirimi kapat"
              className="-mt-1 -mr-1 rounded-full p-1.5 text-muted hover:bg-page hover:text-ink focus-ring"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        )
      })}
    </section>
  )
}
