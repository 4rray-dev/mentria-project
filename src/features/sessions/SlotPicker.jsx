import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../../components/ui'
import { cn } from '../../utils/cn.js'
import { formatDayTitle } from './booking.js'

const dayLong = new Intl.DateTimeFormat('tr-TR', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

/**
 * Haftalık müsait saatler. Dolu slotlar gri ve seçilemez, seçili slot koyu görünür.
 * days: buildWeek() sonucu · selected: seçili slotun startsAt değeri · onSelect(slot, gün)
 */
export default function SlotPicker({
  days,
  weekLabel,
  selected,
  onSelect,
  canPrev,
  canNext,
  onPrev,
  onNext,
}) {
  const hasAnySlot = days.some((day) => day.slots.some((slot) => !slot.taken))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-h3">Müsait saatler</h2>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onPrev}
            disabled={!canPrev}
            aria-label="Önceki hafta"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </Button>
          <span className="min-w-36 text-center text-small font-bold" aria-live="polite">
            {weekLabel}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onNext}
            disabled={!canNext}
            aria-label="Sonraki hafta"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </div>

      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {days.map(({ dateKey, blocked, slots }) => {
          const label = dayLong.format(new Date(`${dateKey}T00:00:00Z`))
          return (
            <li key={dateKey} className="space-y-2" aria-label={label}>
              <p className="text-small font-bold">{formatDayTitle(dateKey)}</p>
              {blocked ? (
                <p className="text-small text-muted">Kapalı</p>
              ) : slots.length === 0 ? (
                <p className="text-small text-muted">—</p>
              ) : (
                <ul className="space-y-1.5">
                  {slots.map((slot) => {
                    const isSelected = selected === slot.startsAt
                    return (
                      <li key={slot.startsAt}>
                        <button
                          type="button"
                          disabled={slot.taken}
                          aria-pressed={isSelected}
                          aria-label={`${label} ${slot.start}${slot.taken ? ', dolu' : ''}`}
                          onClick={() => onSelect(slot, dateKey)}
                          className={cn(
                            'w-full rounded-input border px-2 py-1.5 text-small font-bold transition focus-ring',
                            slot.taken
                              ? 'cursor-not-allowed border-line bg-line text-muted line-through'
                              : isSelected
                                ? 'border-ink bg-ink text-page'
                                : 'border-line bg-surface hover:border-ink',
                          )}
                        >
                          {slot.start}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </li>
          )
        })}
      </ol>

      {hasAnySlot ? (
        <p className="text-small text-muted">Gri: dolu (seçilemez) · Koyu: seçili</p>
      ) : (
        <p className="text-small text-muted">
          Bu hafta boş saat yok. Sonraki haftalara bakabilirsin.
        </p>
      )}
    </div>
  )
}
