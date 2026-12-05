import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, Icon3D, Skeleton } from '../../components/ui'
import { cn } from '../../utils/cn.js'

/**
 * Mentor ve mentee ana sayfalarındaki bölüm kartı: ikon, başlık ve ilgili sayfaya bağlantı.
 * <DashboardCard title="Aktif hedeflerim" icon="bullseye" to="/goals">…</DashboardCard>
 */
export default function DashboardCard({
  title,
  icon,
  to,
  linkLabel = 'Tümünü gör',
  className,
  children,
}) {
  return (
    <Card as="section" className={cn('flex min-w-0 flex-col gap-4', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {icon && <Icon3D name={icon} size={28} alt="" />}
          <h2 className="text-h3">{title}</h2>
        </div>
        {to && (
          <Link to={to} className="link inline-flex items-center gap-1 text-small">
            {linkLabel}
            <span className="sr-only">: {title}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </Card>
  )
}

const ACTION_VARIANTS = {
  primary: 'bg-brand text-on-brand hover:brightness-95',
  secondary: 'bg-ink text-page hover:opacity-90',
  ghost: 'border border-line text-ink hover:bg-line',
}

/**
 * Buton görünümlü bağlantı. to → uygulama içi sayfa, href → dış adres (yeni sekmede açılır).
 * <ActionLink to="/goals" variant="ghost">Hedeflerim</ActionLink>
 */
export function ActionLink({ to, href, variant = 'primary', className, children }) {
  const classes = cn(
    'inline-flex h-9 items-center gap-2 rounded-full px-4 text-small font-semibold transition-[background-color,filter] duration-150 ease-out focus-ring',
    ACTION_VARIANTS[variant],
    className,
  )

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {children}
      </a>
    )
  }
  return (
    <Link to={to} className={classes}>
      {children}
    </Link>
  )
}

/** Dashboard yüklenirken: isteğe bağlı KPI satırı + kart iskeletleri. */
export function DashboardSkeleton({ kpiCount = 0, cardCount = 4 }) {
  return (
    <div className="space-y-6" aria-busy="true">
      {kpiCount > 0 && (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: kpiCount }, (_, index) => (
            <Card key={index} padding="sm" className="space-y-3">
              <Skeleton className="size-10 rounded-input" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-4 w-24" />
            </Card>
          ))}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: cardCount }, (_, index) => (
          <Card key={index} className="space-y-4">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </Card>
        ))}
      </div>
    </div>
  )
}
