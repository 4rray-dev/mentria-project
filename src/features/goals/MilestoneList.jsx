import { Trash2 } from 'lucide-react'
import { Button, Select, StatusTag } from '../../components/ui'
import { cn } from '../../utils/cn.js'
import { MILESTONE_STATUS, OPEN_STATUSES, isOpen, isOverdue } from './goalProgress.js'

const dueText = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' })
const STATUS_OPTIONS = [
  { value: MILESTONE_STATUS.TODO, label: 'Yapılacak' },
  { value: MILESTONE_STATUS.IN_PROGRESS, label: 'Devam ediyor' },
]

/**
 * Hedefin adımları.
 * Mentee açık adımı "Tamamladım" ile onaya gönderir; mentor onay bekleyen adımı onaylar.
 * Son tarihi geçmiş açık adımlar kırmızı çerçeve ve "Gecikti" etiketiyle ayrışır.
 */
export default function MilestoneList({
  milestones,
  isMentor,
  todayKey,
  busyId,
  onStatusChange,
  onSubmit,
  onApprove,
  onDelete,
}) {
  if (milestones.length === 0) {
    return <p className="text-small text-muted">Bu hedefe henüz adım eklenmedi.</p>
  }

  return (
    <ul className="space-y-2">
      {milestones.map((milestone) => {
        const overdue = isOverdue(milestone, todayKey)
        const busy = busyId === milestone.id
        const due = milestone.due_date
          ? dueText.format(new Date(`${milestone.due_date}T00:00:00`))
          : null

        return (
          <li
            key={milestone.id}
            className={cn(
              'flex flex-col gap-3 rounded-card border p-3 sm:flex-row sm:items-center sm:justify-between',
              overdue ? 'border-danger bg-danger/5' : 'border-line',
            )}
          >
            <div className="min-w-0 space-y-1">
              <p
                className={cn(
                  'font-bold',
                  milestone.status === MILESTONE_STATUS.DONE && 'text-muted line-through',
                )}
              >
                {milestone.title}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-small">
                {due && (
                  <span className={overdue ? 'font-bold text-danger' : 'text-muted'}>
                    Son tarih: <time dateTime={milestone.due_date}>{due}</time>
                  </span>
                )}
                {!isOpen(milestone) && <StatusTag status={milestone.status} />}
                {overdue && <StatusTag label="Gecikti" tone="danger" />}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {isOpen(milestone) && (
                <Select
                  size="sm"
                  aria-label={`${milestone.title} durumu`}
                  value={milestone.status}
                  options={STATUS_OPTIONS}
                  disabled={busy}
                  onChange={(event) => onStatusChange(milestone, event.target.value)}
                />
              )}
              {!isMentor && OPEN_STATUSES.includes(milestone.status) && (
                <Button size="sm" loading={busy} onClick={() => onSubmit(milestone)}>
                  Tamamladım
                </Button>
              )}
              {isMentor && milestone.status === MILESTONE_STATUS.PENDING_APPROVAL && (
                <Button size="sm" loading={busy} onClick={() => onApprove(milestone)}>
                  Onayla
                </Button>
              )}
              {isMentor && (
                <button
                  type="button"
                  onClick={() => onDelete(milestone)}
                  disabled={busy}
                  aria-label={`${milestone.title} adımını sil`}
                  className="rounded-full p-2 text-muted transition hover:bg-line hover:text-ink focus-ring disabled:opacity-50"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
