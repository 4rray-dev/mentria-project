import { cn } from '../../utils/cn.js'

const tones = {
  neutral: { tag: 'bg-line text-ink', dot: 'bg-muted' },
  brand: { tag: 'bg-brand text-on-brand', dot: 'bg-on-brand' },
  success: { tag: 'bg-success/15 text-ink', dot: 'bg-success' },
  warning: { tag: 'bg-warning/15 text-ink', dot: 'bg-warning' },
  danger: { tag: 'bg-danger/15 text-ink', dot: 'bg-danger' },
}

// Veri modelindeki durum değerleri → ekranda görünen Türkçe etiket
const presets = {
  pending: { label: 'Beklemede', tone: 'warning' },
  accepted: { label: 'Onaylandı', tone: 'success' },
  rejected: { label: 'Reddedildi', tone: 'danger' },
  ended: { label: 'Sonlandırıldı', tone: 'neutral' },
  scheduled: { label: 'Planlandı', tone: 'brand' },
  completed: { label: 'Tamamlandı', tone: 'success' },
  cancelled: { label: 'İptal edildi', tone: 'neutral' },
  no_show: { label: 'Katılmadı', tone: 'danger' },
  todo: { label: 'Yapılacak', tone: 'neutral' },
  in_progress: { label: 'Devam ediyor', tone: 'brand' },
  pending_approval: { label: 'Onay bekliyor', tone: 'warning' },
  done: { label: 'Tamamlandı', tone: 'success' },
}

/**
 * Kullanım: <StatusTag status="pending" />
 * Hazır olmayan bir durum için: <StatusTag label="Gecikti" tone="danger" />
 */
export default function StatusTag({ status, label, tone, className }) {
  const preset = presets[status] ?? {}
  const style = tones[tone ?? preset.tone ?? 'neutral'] ?? tones.neutral
  const text = label ?? preset.label ?? status

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-small whitespace-nowrap',
        style.tag,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', style.dot)} aria-hidden="true" />
      {text}
    </span>
  )
}
