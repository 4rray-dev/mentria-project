import { Link } from 'react-router-dom'
import { Card, Icon3D } from '../../components/ui'
import { cn } from '../../utils/cn.js'

/**
 * Dashboard özet kartı.
 * <KpiCard icon="mentor" label="Aktif mentor" value={12} hint="3 mentorun kontenjanı dolu" to="/admin/users" />
 *
 * icon: 3D ikon adı (docs/ikon-listesi.md)
 * value: sayı ya da metin; null / undefined ise "—" gösterilir (veri henüz yok)
 * to: verilirse kart tıklanabilir bağlantı olur
 */
export default function KpiCard({ icon, label, value, hint, to }) {
  const hasValue = value !== null && value !== undefined

  const content = (
    <Card
      padding="sm"
      className={cn(
        'flex h-full flex-col gap-3',
        to && 'transition-colors duration-150 ease-out group-hover:border-ink',
      )}
    >
      <Icon3D name={icon} size={40} alt="" />
      <div className="space-y-0.5">
        <p className={cn('text-h1', !hasValue && 'text-muted')}>{hasValue ? value : '—'}</p>
        <p className="font-bold">{label}</p>
        {hint && <p className="text-small text-muted">{hint}</p>}
      </div>
    </Card>
  )

  if (!to) return content

  return (
    <Link to={to} className="group block h-full rounded-card focus-ring">
      {content}
    </Link>
  )
}
