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

/* ---------- Grafikler ve tablolar (FE-25) ---------- */

// Bu kadar gündür tamamlanmış görüşmesi olmayan eşleşmiş mentee "risk altında" (FE-15 dashboard ile aynı eşik)
export const AT_RISK_DAYS = 14
// Adımlarda bitiş tarihi alanı yok: tarihi (due_date) varsa o, yoksa oluşturulduktan bu kadar gün sonra
// hâlâ yapılacak / devam ediyor durumundaki adım "gecikmiş" sayılır
export const OVERDUE_STEP_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000
const MATCH_ACCEPTED = 'accepted'

export const SESSION_STATUS_LABELS = {
  [SESSION_STATUS.COMPLETED]: 'Tamamlandı',
  [SESSION_STATUS.SCHEDULED]: 'Planlı',
  [SESSION_STATUS.CANCELLED]: 'İptal',
  [SESSION_STATUS.NO_SHOW]: 'Katılmadı',
}

const weekLabel = new Intl.DateTimeFormat('tr', { day: 'numeric', month: 'short' })
const profileName = (profile) => `${profile.first_name} ${profile.last_name}`

// Aralık + mentor/uzmanlık filtresine uyan görüşmeler (KPI'lar ile aynı kapsam)
function reportScope(data, filters, now) {
  const { start, end } = resolveDateRange(filters, now)
  const mentorIds = filterMentorIds(data, filters)
  const inRange = (iso) => {
    const date = new Date(iso)
    return date >= start && date < end
  }
  const sessions = data.sessions.filter(
    (session) => mentorIds.has(session.mentor_id) && inRange(session.scheduled_at),
  )
  return { start, end, mentorIds, inRange, sessions }
}

// Hedefin tamamlanan adım oranı (0–1); durumu olan adımı yoksa null
function goalRatio(goal, milestones) {
  const steps = milestones.filter(
    (milestone) => milestone.goal_id === goal.id && typeof milestone.status === 'string',
  )
  if (steps.length === 0) return null
  return steps.filter((step) => step.status === 'done').length / steps.length
}

// Tamamlanmış görüşmelerin notlarındaki 1–5 puanlar
function ratingsOf(sessions, sessionNotes) {
  const completedIds = new Set(
    sessions
      .filter((session) => session.status === SESSION_STATUS.COMPLETED)
      .map((session) => session.id),
  )
  return sessionNotes
    .filter((note) => completedIds.has(note.session_id))
    .map((note) => Number(note.rating))
    .filter((rating) => rating >= 1 && rating <= 5)
}

const roundOne = (value) => (value === null ? null : Math.round(value * 10) / 10)

/**
 * Haftalık görüşme trendi: aralıktaki her hafta (pazartesi başlangıçlı) için görüşme sayısı.
 * [{ key: '2026-09-07', label: '7 Eyl', total, completed }]
 */
export function computeWeeklyTrend(data, filters, now) {
  const { start, end, sessions } = reportScope(data, filters, now)
  const weeks = []
  for (let week = startOfWeek(start); week < end; week = addDays(week, 7)) {
    weeks.push({ key: toDateKey(week), label: weekLabel.format(week), total: 0, completed: 0 })
  }
  const byKey = new Map(weeks.map((week) => [week.key, week]))
  for (const session of sessions) {
    const week = byKey.get(toDateKey(startOfWeek(new Date(session.scheduled_at))))
    if (!week) continue
    week.total += 1
    if (session.status === SESSION_STATUS.COMPLETED) week.completed += 1
  }
  return weeks
}

/** Görüşme durum dağılımı: [{ status, label, count }] (sıra sabit, KPI'lardaki sayılarla aynı) */
export function computeStatusDistribution(data, filters, now) {
  const { sessions } = reportScope(data, filters, now)
  return Object.entries(SESSION_STATUS_LABELS).map(([status, label]) => ({
    status,
    label,
    count: sessions.filter((session) => session.status === status).length,
  }))
}

/**
 * Mentor bazında yük: aralıktaki görüşme sayısı (iptaller hariç) + şu anki mentee / kontenjan.
 * data.requests gerekir. Çoktan aza sıralı.
 * [{ id, name, sessions, completed, menteeCount, capacity }]
 */
export function computeMentorLoad(data, filters, now) {
  const { mentorIds, sessions } = reportScope(data, filters, now)
  const accepted = (data.requests ?? []).filter((request) => request.status === MATCH_ACCEPTED)
  const collator = new Intl.Collator('tr')

  return data.profiles
    .filter((profile) => mentorIds.has(profile.id))
    .map((mentor) => {
      const own = sessions.filter(
        (session) => session.mentor_id === mentor.id && session.status !== SESSION_STATUS.CANCELLED,
      )
      return {
        id: mentor.id,
        name: profileName(mentor),
        sessions: own.length,
        completed: own.filter((session) => session.status === SESSION_STATUS.COMPLETED).length,
        menteeCount: accepted.filter((request) => request.mentor_id === mentor.id).length,
        capacity:
          data.mentorDetails.find((detail) => detail.profile_id === mentor.id)?.max_mentees ?? 0,
      }
    })
    .sort((a, b) => b.sessions - a.sessions || collator.compare(a.name, b.name))
}

/**
 * Uzmanlık alanına göre hedef tamamlama: aralıkta oluşturulan hedefler, mentorun uzmanlık alanlarına göre.
 * Birden çok alanı olan mentorun hedefi her alanında sayılır; uzmanlık filtresi seçiliyse yalnız o alan.
 * [{ expertise, completion (%), goalCount }]
 */
export function computeGoalCompletionByExpertise(data, filters, now) {
  const { mentorIds, inRange } = reportScope(data, filters, now)
  const groups = new Map()

  for (const goal of data.goals) {
    if (!mentorIds.has(goal.mentor_id) || !inRange(goal.created_at)) continue
    const ratio = goalRatio(goal, data.milestones)
    if (ratio === null) continue
    const expertise =
      data.mentorDetails.find((detail) => detail.profile_id === goal.mentor_id)?.expertise ?? []
    for (const area of expertise) {
      if (filters.expertise && area !== filters.expertise) continue
      if (!groups.has(area)) groups.set(area, [])
      groups.get(area).push(ratio)
    }
  }

  return [...groups.entries()]
    .map(([expertise, ratios]) => ({
      expertise,
      completion: Math.round(average(ratios) * 100),
      goalCount: ratios.length,
    }))
    .sort((a, b) => a.expertise.localeCompare(b.expertise, 'tr'))
}

/**
 * Mentor performans tablosu. data.requests gerekir.
 * Mentee sayısı bugünkü eşleşmeler; görüşme ve puan seçilen aralıktan.
 * [{ id, name, avatarUrl, expertise, menteeCount, capacity, sessions, completed, ratingAverage, ratingCount }]
 */
export function computeMentorPerformance(data, filters, now) {
  const { mentorIds, sessions } = reportScope(data, filters, now)
  const accepted = (data.requests ?? []).filter((request) => request.status === MATCH_ACCEPTED)

  return data.profiles
    .filter((profile) => mentorIds.has(profile.id))
    .map((mentor) => {
      const detail = data.mentorDetails.find((item) => item.profile_id === mentor.id)
      const own = sessions.filter((session) => session.mentor_id === mentor.id)
      const ratings = ratingsOf(own, data.sessionNotes)
      return {
        id: mentor.id,
        name: profileName(mentor),
        avatarUrl: mentor.avatar_url ?? null,
        expertise: detail?.expertise ?? [],
        menteeCount: accepted.filter((request) => request.mentor_id === mentor.id).length,
        capacity: detail?.max_mentees ?? 0,
        sessions: own.length,
        completed: own.filter((session) => session.status === SESSION_STATUS.COMPLETED).length,
        ratingAverage: roundOne(average(ratings)),
        ratingCount: ratings.length,
      }
    })
}

// Adım gecikmiş mi: tamamlanmamış (yapılacak / devam ediyor) ve tarihi geçmiş
function isOverdueStep(step, now) {
  if (step.status === 'done' || step.status === 'pending_approval') return false
  const due = step.due_date
    ? addDays(new Date(step.due_date), 1)
    : addDays(new Date(step.created_at), OVERDUE_STEP_DAYS)
  return due <= now
}

/**
 * Risk altındaki mentee'ler: eşleşmiş ve 14+ gündür (ya da hiç) tamamlanmış görüşmesi olmayanlar.
 * Tarih aralığından bağımsız, bugünkü duruma göre; mentor/uzmanlık filtresi eşleştiği mentora uygulanır.
 * data.requests gerekir. En uzun süredir görüşmeyen en üstte.
 * [{ id, name, avatarUrl, mentors, lastSessionAt, days (null = hiç), overdueSteps }]
 */
export function computeAtRiskMentees(data, filters, now) {
  const mentorIds = filterMentorIds(data, filters)
  const profileById = new Map(data.profiles.map((profile) => [profile.id, profile]))
  const accepted = (data.requests ?? []).filter((request) => request.status === MATCH_ACCEPTED)

  const menteeIds = [
    ...new Set(
      accepted
        .filter((request) => mentorIds.has(request.mentor_id))
        .map((request) => request.mentee_id),
    ),
  ]

  return menteeIds
    .map((menteeId) => profileById.get(menteeId))
    .filter(Boolean)
    .map((mentee) => {
      const completedDates = data.sessions
        .filter(
          (session) =>
            session.mentee_id === mentee.id &&
            session.status === SESSION_STATUS.COMPLETED &&
            new Date(session.scheduled_at) <= now,
        )
        .map((session) => new Date(session.scheduled_at).getTime())
      const last = completedDates.length > 0 ? Math.max(...completedDates) : null
      const goalIds = new Set(
        data.goals.filter((goal) => goal.mentee_id === mentee.id).map((goal) => goal.id),
      )
      const mentors = accepted
        .filter((request) => request.mentee_id === mentee.id)
        .map((request) => profileById.get(request.mentor_id))
        .filter(Boolean)
        .map(profileName)

      return {
        id: mentee.id,
        name: profileName(mentee),
        avatarUrl: mentee.avatar_url ?? null,
        mentors,
        lastSessionAt: last === null ? null : new Date(last).toISOString(),
        days: last === null ? null : Math.floor((now.getTime() - last) / DAY_MS),
        overdueSteps: data.milestones.filter(
          (step) => goalIds.has(step.goal_id) && isOverdueStep(step, now),
        ).length,
      }
    })
    .filter((row) => row.days === null || row.days >= AT_RISK_DAYS)
    .sort((a, b) => (b.days ?? Infinity) - (a.days ?? Infinity))
}

/* ---------- Dışa aktarma (FE-27) ---------- */

const TURKISH_ASCII = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }
const dateTimeLabel = new Intl.DateTimeFormat('tr', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** "Kuzey Yazılım Akademisi" → "kuzey-yazilim-akademisi" (dosya adında güvenli) */
export function slugify(text) {
  const slug = text
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, (letter) => TURKISH_ASCII[letter])
    .normalize('NFD')
    .replace(/\p{M}/gu, '') // aksan işaretleri (é → e)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'akademi'
}

/** Dışa aktarılan dosyanın adı (uzantısız): akademi-adi_rapor_2026-12-04 */
export function reportFileName(academyName, date) {
  return `${slugify(academyName ?? '')}_rapor_${toDateKey(date)}`
}

/**
 * Dosyaya yazılan filtre bilgisi (Excel özet sayfası ve PDF başlığı aynı listeyi kullanır).
 * [{ label, value }]
 */
export function describeReportFilters({ academyName, range, mentorName, expertise, generatedAt }) {
  return [
    { label: 'Akademi', value: academyName },
    { label: 'Tarih aralığı', value: formatRange(range) },
    { label: 'Mentor', value: mentorName || 'Tüm mentorlar' },
    { label: 'Uzmanlık', value: expertise || 'Tüm alanlar' },
    { label: 'Rapor tarihi', value: dateTimeLabel.format(generatedAt) },
  ]
}
