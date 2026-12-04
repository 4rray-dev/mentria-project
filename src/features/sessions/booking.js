// Randevu hesapları. Müsaitlik saatleri İstanbul saatidir (docs/veri-modeli.md · availability_slots);
// hesaplar tarayıcının saat diliminden bağımsız olsun diye tarihler 'YYYY-AA-GG' anahtarlarıyla yürür
// ve görüşme anı İstanbul saatiyle (UTC+3, yaz saati uygulaması yok) oluşturulur.

import { DEFAULT_SESSION_DURATION, WEEK_DAYS, splitIntoSlots } from '../availability/slots.js'

export const TIME_ZONE = 'Europe/Istanbul'
const UTC_OFFSET = '+03:00'
const DAY_MS = 24 * 60 * 60 * 1000
const MINUTE_MS = 60 * 1000

export const BOOKING_WEEKS = 4 // bu hafta + 3 hafta ileri
export const LATE_CANCEL_HOURS = 24
export const MAX_TOPIC_LENGTH = 100
export const MAX_NOTE_LENGTH = 500

/* ---------- Tarih anahtarları (İstanbul takvimi) ---------- */

const keyToUtcDate = (key) => new Date(`${key}T00:00:00Z`)

export function addDaysToKey(key, days) {
  return new Date(keyToUtcDate(key).getTime() + days * DAY_MS).toISOString().slice(0, 10)
}

/** 1 = Pazartesi … 7 = Pazar */
export const weekdayOfKey = (key) => keyToUtcDate(key).getUTCDay() || 7

/** Verilen anın İstanbul'daki tarihi: 'YYYY-AA-GG' */
export function istanbulDateKey(date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(date)
}

/** Verilen anın İstanbul'daki haftasının pazartesisi */
export const weekStartKey = (date) => {
  const key = istanbulDateKey(date)
  return addDaysToKey(key, 1 - weekdayOfKey(key))
}

/** '2026-12-10' + '20:00' → İstanbul saatiyle o an */
export const slotDate = (dateKey, time) => new Date(`${dateKey}T${time}:00${UTC_OFFSET}`)

/* ---------- Biçimlendirme ---------- */

const formatters = {
  weekRange: new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC', day: 'numeric', month: 'long' }),
  full: new Intl.DateTimeFormat('tr-TR', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }),
  time: new Intl.DateTimeFormat('tr-TR', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
  }),
}

/** "Sal 8" */
export const formatDayTitle = (key) =>
  `${WEEK_DAYS[weekdayOfKey(key) - 1].short} ${keyToUtcDate(key).getUTCDate()}`
export const formatWeekRange = (startKey) =>
  `${formatters.weekRange.format(keyToUtcDate(startKey))} – ${formatters.weekRange.format(
    keyToUtcDate(addDaysToKey(startKey, 6)),
  )}`
/** "Salı 10 Aralık · 20:00" */
export const formatSessionTime = (iso) =>
  `${formatters.full.format(new Date(iso))} · ${formatters.time.format(new Date(iso))}`

/* ---------- Slotlar ---------- */

const sessionDuration = (session) => session.duration_minutes ?? DEFAULT_SESSION_DURATION

// Mentorun planlanmış görüşmelerinin kapladığı zaman aralıkları
function busyIntervals(sessions, ignoreSessionId) {
  return sessions
    .filter((session) => session.status === 'scheduled' && session.id !== ignoreSessionId)
    .map((session) => {
      const start = new Date(session.scheduled_at).getTime()
      return { start, end: start + sessionDuration(session) * MINUTE_MS }
    })
}

const overlapsBusy = (start, end, busy) =>
  busy.some((interval) => start < interval.end && interval.start < end)

/**
 * Bir haftanın günleri ve slotları.
 * Geçmiş saatler gösterilmez; mentorun planlanmış görüşmesiyle çakışan slot 'taken' olur;
 * mentorun kapattığı tarihte slot yoktur.
 * ignoreSessionId: yeniden planlanan görüşme kendi saatini doldurmasın diye hesaba katılmaz.
 */
export function buildWeek({
  startKey,
  ranges,
  durationMinutes,
  blockedDates = [],
  sessions,
  now,
  ignoreSessionId,
}) {
  const busy = busyIntervals(sessions, ignoreSessionId)
  const nowMs = now.getTime()

  return WEEK_DAYS.map((day, index) => {
    const dateKey = addDaysToKey(startKey, index)
    const blocked = blockedDates.includes(dateKey)
    const slots = blocked
      ? []
      : ranges
          .filter((range) => range.day_of_week === day.value)
          .flatMap((range) => splitIntoSlots(range, durationMinutes))
          .map((slot) => {
            const start = slotDate(dateKey, slot.start).getTime()
            const end = start + durationMinutes * MINUTE_MS
            return {
              ...slot,
              startsAt: new Date(start).toISOString(),
              taken: overlapsBusy(start, end, busy),
              past: start <= nowMs,
            }
          })
          .filter((slot) => !slot.past)
          .sort((a, b) => a.start.localeCompare(b.start))

    return { dateKey, day, blocked, slots }
  })
}

/**
 * Kaydetmeden hemen önce: slot hâlâ alınabilir mi? Uygunsa undefined, değilse sebep.
 * startsAt mentorun güncel müsaitliğinde, kapalı olmayan bir günde, gelecekte ve boş olmalı.
 */
export function slotProblem({
  startsAt,
  ranges,
  durationMinutes,
  blockedDates = [],
  sessions,
  now,
  ignoreSessionId,
}) {
  const start = new Date(startsAt)
  if (start.getTime() <= now.getTime()) return 'Bu saat geçti. Başka bir saat seç.'

  const dateKey = istanbulDateKey(start)
  const week = buildWeek({
    startKey: weekStartKey(start),
    ranges,
    durationMinutes,
    blockedDates,
    sessions,
    now,
    ignoreSessionId,
  })
  const slot = week
    .find((day) => day.dateKey === dateKey)
    ?.slots.find((item) => item.startsAt === start.toISOString())

  if (!slot) return 'Mentorun bu saatte artık müsait değil. Başka bir saat seç.'
  if (slot.taken) return 'Bu saat az önce doldu. Başka bir saat seç.'
  return undefined
}

export const hoursUntil = (iso, now) => (new Date(iso).getTime() - now.getTime()) / (60 * MINUTE_MS)
