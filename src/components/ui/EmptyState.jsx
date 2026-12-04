import { cn } from '../../utils/cn.js'

/**
 * Liste boşken gösterilir.
 * <EmptyState icon={<Icon3D ... />} title="Henüz talep yok" description="..." action={<Button>Mentor bul</Button>} />
 */
export default function EmptyState({ icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-6 py-12 text-center', className)}>
      {icon && (
        <div className="mb-1" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="text-h3">{title}</h3>
      {description && <p className="max-w-sm text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
