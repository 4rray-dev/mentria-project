// Rapor hesaplamaları (FE-22). Saf fonksiyonlar: veri + filtre → sonuç.
// Grafikler (FE-25) ve dışa aktarma (FE-27) da aynı fonksiyonları kullanır; ekranla dosya aynı sayıyı verir.

import { addDays, startOfWeek, toDateKey } from './date.js'

/* ---------- Filtreler ---------- */

export const RANGE_OPTIONS = [
  { value: 'week', label: 'Bu hafta' },
  { value: 'month', label: 'Bu ay' },
  { value: '3months', label: 'Son 3 ay' },
  { value: 'custom', label: 'Özel' },
]

// Varsayılan: son 3 ay (ayın ilk günlerinde "bu ay" neredeyse boş görüneceği için)
export const DEFAULT_FILTERS = {
  range: '3months',
  from: '',
  to: '',
  mentor: '',
  expertise: '',
  academy: '',
}

const RANGE_VALUES = new Set(RANGE_OPTIONS.map((option) => option.value))
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

/** URL'deki ?range=...&mentor=... değerlerini filtre nesnesine çevirir; geçersiz değerler varsayılana döner. */
export function parseReportFilters(searchParams) {
  const get = (key) => searchParams.get(key)?.trim() ?? ''
  const range = RANGE_VALUES.has(get('range')) ? get('range') : DEFAULT_FILTERS.range
  const from = DATE_KEY.test(get('from')) ? get('from') : ''
  const to = DATE_KEY.test(get('to')) ? get('to') : ''
  return {
    range,
    from: range === 'custom' ? from : '',
    to: range === 'custom' ? to : '',
    mentor: get('mentor'),
    expertise: get('expertise'),
    academy: get('academy'),
  }
}

/** Filtre nesnesini URL parametrelerine çevirir; varsayılan değerler URL'ye yazılmaz. */
export function toSearchParams(filters) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value && value !== DEFAULT_FILTERS[key]) params.set(key, value)
  }
  return params
}

const parseDateKey = (key) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/**
 * Seçilen aralığın başlangıç (dahil) ve bitiş (hariç) anları.
 * Bu hafta: pazartesiden pazartesiye · Bu ay: ayın 1'inden sonraki ayın 1'ine ·
 * Son 3 ay: 3 ay önceki günden yarına · Özel: başlangıç gününden bitiş gününün ertesine
 * (Özel seçilip tarihler girilmemişse varsayılan aralık kullanılır)
 */
export function resolveDateRange({ range, from, to }, now) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  if (range === 'week') {
    const start = startOfWeek(now)
    return { start, end: addDays(start, 7) }
  }
  if (range === '3months') {
    const start = new Date(today)
    start.setMonth(start.getMonth() - 3)
    return { start, end: addDays(today, 1) }
  }
  if (range === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    return { start, end: new Date(now.getFullYear(), now.getMonth() + 1, 1) }
  }
  if (range === 'custom' && from && to) {
    const [first, last] = from <= to ? [from, to] : [to, from]
    return { start: parseDateKey(first), end: addDays(parseDateKey(last), 1) }
  }
  // Tarihleri eksik 'custom' → varsayılan aralık
  return resolveDateRange({ range: DEFAULT_FILTERS.range }, now)
}

const dateLabel = new Intl.DateTimeFormat('tr', { day: 'numeric', month: 'short', year: 'numeric' })

/** "1 Ara 2026 – 31 Ara 2026" */
export function formatRange({ start, end }) {
  return `${dateLabel.format(start)} – ${dateLabel.format(addDays(end, -1))}`
}

export const rangeToInputs = ({ start, end }) => ({
  from: toDateKey(start),
  to: toDateKey(addDays(end, -1)),
})

/* ---------- Hesaplama ---------- */

// Görüşme durumları. 'no_show' (katılmadı) FE-24 ile gelecek; o zamana kadar no-show sayısı "—".
export const SESSION_STATUS = {
  SCHEDULED: 'scheduled',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
}

const percent = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : null)
const average = (values) =>
  values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : null

/** Filtrede seçilebilecek uzmanlık alanları (mentorların expertise listelerinden, alfabetik) */
export function expertiseOptions(mentorDetails) {
  return [...new Set(mentorDetails.flatMap((detail) => detail.expertise ?? []))].sort((a, b) =>
    a.localeCompare(b, 'tr'),
  )
}

/** Mentor ve uzmanlık filtresine uyan mentorların id'leri */
export function filterMentorIds({ profiles, mentorDetails }, { mentor, expertise }) {
  return new Set(
    profiles
      .filter((profile) => profile.role === 'mentor')
      .filter((profile) => !mentor || profile.id === mentor)
      .filter((profile) => {
        if (!expertise) return true
        const detail = mentorDetails.find((item) => item.profile_id === profile.id)
        return detail?.expertise?.includes(expertise) ?? false
      })
      .map((profile) => profile.id),
  )
}

/**
 * KPI özeti.
 * data: { profiles, mentorDetails, sessions, sessionNotes, goals, milestones } (tek akademinin verisi)
 *
 * - Görüşme sayıları: görüşme zamanı (scheduled_at) seçilen aralıkta olanlar
 * - Katılım oranı: gerçekleşen / zamanı gelmiş görüşmeler (tamamlanan + iptal + katılmadı)
 * - Hedef tamamlama: aralıkta oluşturulan hedeflerin, hedef başına tamamlanan adım oranı ortalaması
 * - Ortalama değerlendirme: aralıktaki tamamlanmış görüşmelerin notlarındaki 1–5 puan (FE-24 ile gelecek)
 */
export function computeReportKpis(data, filters, now) {
  const { sessions, sessionNotes, goals, milestones } = data
  const { start, end } = resolveDateRange(filters, now)
  const mentorIds = filterMentorIds(data, filters)
  const inRange = (iso) => {
    const date = new Date(iso)
    return date >= start && date < end
  }

  const rangeSessions = sessions.filter(
    (session) => mentorIds.has(session.mentor_id) && inRange(session.scheduled_at),
  )
  const count = (status) => rangeSessions.filter((session) => session.status === status).length

  const completed = count(SESSION_STATUS.COMPLETED)
  const cancelled = count(SESSION_STATUS.CANCELLED)
  const noShow = count(SESSION_STATUS.NO_SHOW)
  const scheduled = count(SESSION_STATUS.SCHEDULED)
  const noShowTracked = sessions.some((session) => session.status === SESSION_STATUS.NO_SHOW)

  // Hedef tamamlama
  const rangeGoals = goals.filter(
    (goal) => mentorIds.has(goal.mentor_id) && inRange(goal.created_at),
  )
  const goalRatios = rangeGoals
    .map((goal) => {
      const steps = milestones.filter(
        (milestone) => milestone.goal_id === goal.id && typeof milestone.status === 'string',
      )
      if (steps.length === 0) return null
      return steps.filter((step) => step.status === 'done').length / steps.length
    })
    .filter((ratio) => ratio !== null)
  const goalCompletion = goalRatios.length > 0 ? Math.round(average(goalRatios) * 100) : null

  // Ortalama değerlendirme
  const completedIds = new Set(
    rangeSessions
      .filter((session) => session.status === SESSION_STATUS.COMPLETED)
      .map((session) => session.id),
  )
  const ratings = sessionNotes
    .filter((note) => completedIds.has(note.session_id))
    .map((note) => Number(note.rating))
    .filter((rating) => rating >= 1 && rating <= 5)
  const ratingAverage = average(ratings)

  return {
    range: { start, end },
    total: rangeSessions.length,
    completed,
    cancelled,
    scheduled,
    noShow: noShowTracked ? noShow : null,
    attendanceRate: percent(completed, completed + cancelled + noShow),
    goalCompletion,
    goalCount: rangeGoals.length,
    ratingAverage: ratingAverage === null ? null : Math.round(ratingAverage * 10) / 10,
    ratingCount: ratings.length,
  }
}
