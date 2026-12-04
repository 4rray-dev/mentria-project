const DAY_MS = 24 * 60 * 60 * 1000
const relativeTime = new Intl.RelativeTimeFormat('tr', { numeric: 'auto' })

/** Tarihi "bugün", "dün", "3 gün önce", "2 ay önce" biçiminde yazar. */
export function timeAgo(date, now = Date.now()) {
  const days = Math.round((new Date(date).getTime() - now) / DAY_MS)
  if (days === 0) return 'bugün'
  if (Math.abs(days) < 30) return relativeTime.format(days, 'day')
  return relativeTime.format(Math.round(days / 30), 'month')
}

/** Yerel saate göre 'YYYY-AA-GG' (DatePicker ve blocked_dates biçimi). */
export function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** ISO gün numarası: 1 = Pazartesi … 7 = Pazar (JS getDay'de Pazar 0'dır). */
export function isoWeekday(date) {
  return date.getDay() || 7
}

export function addDays(date, days) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

/** Verilen tarihin haftasının pazartesi günü (saat 00:00). */
export function startOfWeek(date) {
  const monday = addDays(date, 1 - isoWeekday(date))
  monday.setHours(0, 0, 0, 0)
  return monday
}
