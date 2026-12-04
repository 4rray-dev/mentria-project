import { X } from 'lucide-react'
import { StatusTag } from '../../components/ui'
import { cn } from '../../utils/cn.js'
import { addDays, toDateKey } from '../../utils/date.js'
import { WEEK_DAYS, byStartTime, splitIntoSlots } from './slots.js'

const dayLabel = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' })

function RangeBlock({ range, dayName, slots, showSlots, removing, onRemove }) {
  const rangeText = `${range.start_time}–${range.end_time}`

  return (
    <div
      className={cn(
        'space-y-2 rounded-card border border-line bg-brand/15 p-2',
        !showSlots && 'opacity-60',
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-small font-bold">{rangeText}</span>
        <button
          type="button"
          onClick={() => onRemove(range)}
          disabled={removing}
          aria-label={`${dayName} ${rangeText} aralığını sil`}
          className="rounded-full p-1 text-muted transition hover:bg-line hover:text-ink focus-ring disabled:opacity-50"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
      {showSlots &&
        (slots.length > 0 ? (
          <ul className="flex flex-wrap gap-1" aria-label={`${rangeText} slotları`}>
            {slots.map((slot) => (
              <li
                key={slot.start}
                title={`${slot.start}–${slot.end}`}
                className="rounded-full bg-surface px-2 py-0.5 text-small"
              >
                {slot.start}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-small text-muted">Aralık görüşme süresine yetmiyor.</p>
        ))}
    </div>
  )
}

/**
 * Haftalık müsaitlik görünümü. Her günün aralıkları ve görüşme süresine göre slotları gösterilir.
 * Kapatılan tarihte slot gösterilmez; aralıklar silinebilsin diye soluk görünür.
 */
export default function WeeklyGrid({
  weekStart,
  ranges,
  durationMinutes,
  blockedDates,
  removingId,
  onRemoveRange,
}) {
  const todayKey = toDateKey(new Date())

  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
      {WEEK_DAYS.map((day, index) => {
        const date = addDays(weekStart, index)
        const dateKey = toDateKey(date)
        const isBlocked = blockedDates.includes(dateKey)
        const dayRanges = ranges
          .filter((range) => range.day_of_week === day.value)
          .sort(byStartTime)

        return (
          <li
            key={day.value}
            aria-label={`${day.long}, ${dayLabel.format(date)}${isBlocked ? ', kapalı gün' : ''}`}
            className={cn(
              'flex flex-col gap-2 rounded-card border p-3 lg:min-h-36',
              dateKey === todayKey ? 'border-ink' : 'border-line',
              isBlocked && 'bg-line/50',
            )}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-bold">{day.short}</span>
              <time dateTime={dateKey} className="text-small text-muted">
                {dayLabel.format(date)}
              </time>
            </div>

            {isBlocked && <StatusTag label="Kapalı gün" tone="neutral" />}

            {dayRanges.length === 0 && !isBlocked && (
              <p className="text-small text-muted">Müsait değil</p>
            )}

            {dayRanges.map((range) => (
              <RangeBlock
                key={range.id}
                range={range}
                dayName={day.long}
                slots={splitIntoSlots(range, durationMinutes)}
                showSlots={!isBlocked}
                removing={removingId === range.id}
                onRemove={onRemoveRange}
              />
            ))}
          </li>
        )
      })}
    </ol>
  )
}
