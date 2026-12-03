// Müsaitlik hesapları. Saatler 'SS:DD' biçimindedir (ör. '19:00').

export const DEFAULT_SESSION_DURATION = 60
export const SESSION_DURATIONS = [30, 45, 60]

export const WEEK_DAYS = [
  { value: 1, short: 'Pzt', long: 'Pazartesi' },
  { value: 2, short: 'Sal', long: 'Salı' },
  { value: 3, short: 'Çar', long: 'Çarşamba' },
  { value: 4, short: 'Per', long: 'Perşembe' },
  { value: 5, short: 'Cum', long: 'Cuma' },
  { value: 6, short: 'Cmt', long: 'Cumartesi' },
  { value: 7, short: 'Paz', long: 'Pazar' },
]

export const dayName = (dayOfWeek) => WEEK_DAYS.find((day) => day.value === dayOfWeek)?.long

export function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function toTime(totalMinutes) {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
  const minutes = String(totalMinutes % 60).padStart(2, '0')
  return `${hours}:${minutes}`
}

/** Aynı gündeki iki aralık kesişiyor mu? Uç uca eklenen aralıklar (18–19, 19–20) çakışmaz. */
function rangesOverlap(a, b) {
  return (
    a.day_of_week === b.day_of_week &&
    toMinutes(a.start_time) < toMinutes(b.end_time) &&
    toMinutes(b.start_time) < toMinutes(a.end_time)
  )
}

/** Yeni aralıkla çakışan ilk mevcut aralık; çakışma yoksa undefined. */
export function findOverlappingRange(ranges, candidate) {
  return ranges.find((range) => rangesOverlap(range, candidate))
}

/**
 * Aralığı görüşme süresine göre slotlara böler.
 * 19:00–21:00, 45 dk → 19:00–19:45, 19:45–20:30 (sığmayan son 30 dk slot olmaz).
 */
export function splitIntoSlots(range, durationMinutes) {
  const slots = []
  const end = toMinutes(range.end_time)
  for (
    let start = toMinutes(range.start_time);
    start + durationMinutes <= end;
    start += durationMinutes
  ) {
    slots.push({ start: toTime(start), end: toTime(start + durationMinutes) })
  }
  return slots
}

export const byStartTime = (a, b) => a.start_time.localeCompare(b.start_time)
