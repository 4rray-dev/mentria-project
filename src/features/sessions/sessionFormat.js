// Görüşme kartı ve not formu için ortak biçimlendirme (saatler İstanbul saati)
import { DEFAULT_SESSION_DURATION } from '../availability/slots.js'
import { TIME_ZONE } from './booking.js'

const MINUTE_MS = 60 * 1000

export const sessionFormatters = {
  day: new Intl.DateTimeFormat('tr-TR', { timeZone: TIME_ZONE, day: 'numeric' }),
  month: new Intl.DateTimeFormat('tr-TR', { timeZone: TIME_ZONE, month: 'short' }),
  full: new Intl.DateTimeFormat('tr-TR', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }),
  time: new Intl.DateTimeFormat('tr-TR', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
  }),
}

/** "19:00 – 19:45" */
export function formatTimeRange(session) {
  const start = new Date(session.scheduled_at)
  const end = new Date(
    start.getTime() + (session.duration_minutes ?? DEFAULT_SESSION_DURATION) * MINUTE_MS,
  )
  return `${sessionFormatters.time.format(start)} – ${sessionFormatters.time.format(end)}`
}

/** Görüşme saati geldiyse (başladıysa) true */
export const hasStarted = (session, now) => new Date(session.scheduled_at) <= now

const RATING_LABELS = ['', 'Zayıf', 'Geliştirilmeli', 'İyi', 'Çok iyi', 'Mükemmel']

/** "4 / 5 · Çok iyi" */
export const ratingLabel = (rating) => `${rating} / 5 · ${RATING_LABELS[rating] ?? ''}`
