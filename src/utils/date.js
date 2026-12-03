const DAY_MS = 24 * 60 * 60 * 1000
const relativeTime = new Intl.RelativeTimeFormat('tr', { numeric: 'auto' })

/** Tarihi "bugün", "dün", "3 gün önce", "2 ay önce" biçiminde yazar. */
export function timeAgo(date, now = Date.now()) {
  const days = Math.round((new Date(date).getTime() - now) / DAY_MS)
  if (days === 0) return 'bugün'
  if (Math.abs(days) < 30) return relativeTime.format(days, 'day')
  return relativeTime.format(Math.round(days / 30), 'month')
}
