import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button, Card, DatePicker, Input, Radio, Select, Skeleton } from '../../components/ui'
import WeeklyGrid from '../../features/availability/WeeklyGrid.jsx'
import {
  DEFAULT_SESSION_DURATION,
  SESSION_DURATIONS,
  WEEK_DAYS,
  dayName,
  findOverlappingRange,
  toMinutes,
} from '../../features/availability/slots.js'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import {
  createAvailabilitySlot,
  deleteAvailabilitySlot,
  getAvailabilitySlots,
} from '../../services/availabilitySlots.js'
import {
  createMentorDetails,
  getMentorDetails,
  updateMentorDetails,
} from '../../services/mentorDetails.js'
import { addDays, startOfWeek, toDateKey } from '../../utils/date.js'

const EMPTY_RANGE = { day_of_week: '2', start_time: '', end_time: '' }
const dateText = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const fromDateKey = (key) => new Date(`${key}T00:00:00`)

function isWebUrl(text) {
  try {
    return ['http:', 'https:'].includes(new URL(text).protocol)
  } catch {
    return false
  }
}

/* ---------- Veri ve işlemler ---------- */

async function loadAvailability(academyId, mentorId) {
  const [ranges, details] = await Promise.all([
    getAvailabilitySlots(academyId, { mentor_id: mentorId }),
    getMentorDetails(academyId, { profile_id: mentorId }),
  ])
  return { ranges, details: details[0] ?? null }
}

// Mentor detay kaydı yoksa oluşturulur (yeni kayıt olmuş mentor)
function saveMentorDetails(academyId, mentorId, details, changes) {
  return details
    ? updateMentorDetails(academyId, details.id, changes)
    : createMentorDetails(academyId, { profile_id: mentorId, ...changes })
}

// Aralık formunu doğrular; hata yoksa undefined döner
function validateRange(range, existingRanges) {
  if (!range.start_time || !range.end_time) return 'Başlangıç ve bitiş saatini seç.'
  if (toMinutes(range.end_time) <= toMinutes(range.start_time)) {
    return 'Bitiş saati başlangıç saatinden sonra olmalı.'
  }
  const overlap = findOverlappingRange(existingRanges, range)
  if (overlap) {
    return `${dayName(overlap.day_of_week)} ${overlap.start_time}–${overlap.end_time} aralığıyla çakışıyor.`
  }
  return undefined
}

/* ---------- Parçalar ---------- */

function AvailabilitySkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

/* ---------- Sayfa ---------- */

export default function Availability() {
  const { academyId, currentUser } = useAuth()
  const [data, setData] = useState(null) // { ranges, details }
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()))
  const [rangeForm, setRangeForm] = useState(EMPTY_RANGE)
  const [rangeError, setRangeError] = useState()
  const [blockDate, setBlockDate] = useState('')
  const [blockError, setBlockError] = useState()
  const [linkDraft, setLinkDraft] = useState(null) // null → kayıtlı link gösterilir
  const [linkError, setLinkError] = useState()
  const [busy, setBusy] = useState(null) // 'duration' | 'range' | 'block' | 'link' | aralık/tarih anahtarı

  useEffect(() => {
    let ignore = false
    loadAvailability(academyId, currentUser.id)
      .then((result) => {
        if (!ignore) setData(result)
      })
      .catch(() => {
        if (!ignore) toast.error('Müsaitlik bilgileri yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId, currentUser.id])

  const title = (
    <header className="space-y-1">
      <h1 className="text-h1">Müsaitliğim</h1>
      <p className="text-muted">
        Haftalık müsait olduğun saatleri tanımla; aralıklar görüşme süresine göre slotlara bölünür.
      </p>
    </header>
  )

  if (!data) {
    return (
      <section className="space-y-6">
        {title}
        <AvailabilitySkeleton />
      </section>
    )
  }

  const { ranges, details } = data
  const duration = details?.session_duration_minutes ?? DEFAULT_SESSION_DURATION
  const blockedDates = [...(details?.blocked_dates ?? [])].sort()
  const todayKey = toDateKey(new Date())

  // Görev çalışırken busy anahtarını tutar; hata olursa toast gösterir
  const run = async (key, task, errorMessage) => {
    setBusy(key)
    try {
      await task()
    } catch {
      toast.error(errorMessage)
    } finally {
      setBusy(null)
    }
  }

  const updateDetails = async (changes) => {
    const saved = await saveMentorDetails(academyId, currentUser.id, details, changes)
    setData((prev) => ({ ...prev, details: saved }))
  }

  // Seçim hemen gösterilir; kayıt başarısız olursa eski süreye dönülür
  const changeDuration = async (minutes) => {
    const setDuration = (value) =>
      setData((prev) => ({
        ...prev,
        details: { ...prev.details, session_duration_minutes: value },
      }))
    setDuration(minutes)
    setBusy('duration')
    try {
      await updateDetails({ session_duration_minutes: minutes })
      toast.success(`Görüşme süresi ${minutes} dk olarak kaydedildi.`)
    } catch {
      setDuration(duration)
      toast.error('Görüşme süresi kaydedilemedi.')
    } finally {
      setBusy(null)
    }
  }

  const addRange = (event) => {
    event.preventDefault()
    const candidate = { ...rangeForm, day_of_week: Number(rangeForm.day_of_week) }
    const error = validateRange(candidate, ranges)
    setRangeError(error)
    if (error) return

    run(
      'range',
      async () => {
        // Kaydetmeden önce güncel aralıklarla bir kez daha çakışma kontrolü
        const latest = await getAvailabilitySlots(academyId, { mentor_id: currentUser.id })
        const latestError = validateRange(candidate, latest)
        if (latestError) {
          setData((prev) => ({ ...prev, ranges: latest }))
          setRangeError(latestError)
          return
        }
        const created = await createAvailabilitySlot(academyId, {
          mentor_id: currentUser.id,
          ...candidate,
        })
        setData((prev) => ({ ...prev, ranges: [...latest, created] }))
        setRangeForm((prev) => ({ ...prev, start_time: '', end_time: '' }))
        toast.success(
          `${dayName(created.day_of_week)} ${created.start_time}–${created.end_time} eklendi.`,
        )
      },
      'Aralık eklenemedi.',
    )
  }

  const removeRange = (range) =>
    run(
      range.id,
      async () => {
        await deleteAvailabilitySlot(academyId, range.id)
        setData((prev) => ({ ...prev, ranges: prev.ranges.filter((item) => item.id !== range.id) }))
        toast.success(
          `${dayName(range.day_of_week)} ${range.start_time}–${range.end_time} silindi.`,
        )
      },
      'Aralık silinemedi.',
    )

  const addBlockedDate = (event) => {
    event.preventDefault()
    const error = !blockDate
      ? 'Kapatmak istediğin tarihi seç.'
      : blockedDates.includes(blockDate)
        ? 'Bu tarih zaten kapalı.'
        : undefined
    setBlockError(error)
    if (error) return

    run(
      'block',
      async () => {
        await updateDetails({ blocked_dates: [...blockedDates, blockDate].sort() })
        toast.success(`${dateText.format(fromDateKey(blockDate))} kapatıldı.`)
        setBlockDate('')
      },
      'Tarih kapatılamadı.',
    )
  }

  const removeBlockedDate = (dateKey) =>
    run(
      dateKey,
      async () => {
        await updateDetails({ blocked_dates: blockedDates.filter((key) => key !== dateKey) })
        toast.success(`${dateText.format(fromDateKey(dateKey))} yeniden açıldı.`)
      },
      'Tarih açılamadı.',
    )

  // Görüşme linki (Meet / Zoom): yeni randevulara kopyalanır (FE-21)
  const savedLink = details?.meeting_url ?? ''
  const linkValue = linkDraft ?? savedLink
  const saveMeetingLink = (event) => {
    event.preventDefault()
    const link = linkValue.trim()
    const error =
      link && !isWebUrl(link)
        ? 'Geçerli bir bağlantı gir (ör. https://meet.google.com/abc-defg-hij).'
        : undefined
    setLinkError(error)
    if (error) return

    run(
      'link',
      async () => {
        await updateDetails({ meeting_url: link || null })
        setLinkDraft(null)
        toast.success(link ? 'Görüşme linkin kaydedildi.' : 'Görüşme linkin kaldırıldı.')
      },
      'Görüşme linki kaydedilemedi.',
    )
  }

  const weekEnd = addDays(weekStart, 6)

  return (
    <section className="space-y-6">
      {title}

      <Card>
        <fieldset disabled={busy === 'duration'} className="space-y-3">
          <legend className="mb-3 text-h3">Görüşme süresi</legend>
          <div className="flex flex-wrap gap-6">
            {SESSION_DURATIONS.map((minutes) => (
              <Radio
                key={minutes}
                name="session-duration"
                value={minutes}
                label={`${minutes} dk`}
                checked={duration === minutes}
                onChange={() => changeDuration(minutes)}
              />
            ))}
          </div>
        </fieldset>
      </Card>

      <Card>
        <form noValidate onSubmit={saveMeetingLink} className="space-y-4">
          <h2 className="text-h3">Görüşme linkim</h2>
          <Input
            id="meeting-url"
            label="Meet / Zoom linki"
            type="url"
            inputMode="url"
            placeholder="https://meet.google.com/abc-defg-hij"
            hint="Mentee'lerin yeni randevularına otomatik eklenir."
            value={linkValue}
            error={linkError}
            onChange={(event) => {
              setLinkDraft(event.target.value)
              setLinkError(undefined)
            }}
          />
          <Button
            type="submit"
            variant="secondary"
            loading={busy === 'link'}
            disabled={linkValue.trim() === savedLink}
          >
            Linki kaydet
          </Button>
        </form>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <form noValidate onSubmit={addRange} className="space-y-4">
            <h2 className="text-h3">Müsait aralık ekle</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Select
                label="Gün"
                value={rangeForm.day_of_week}
                options={WEEK_DAYS.map((day) => ({ value: String(day.value), label: day.long }))}
                onChange={(event) =>
                  setRangeForm({ ...rangeForm, day_of_week: event.target.value })
                }
              />
              <Input
                label="Başlangıç"
                type="time"
                value={rangeForm.start_time}
                onChange={(event) => setRangeForm({ ...rangeForm, start_time: event.target.value })}
              />
              <Input
                label="Bitiş"
                type="time"
                value={rangeForm.end_time}
                onChange={(event) => setRangeForm({ ...rangeForm, end_time: event.target.value })}
              />
            </div>
            {rangeError && (
              <p role="alert" className="text-small text-danger">
                {rangeError}
              </p>
            )}
            <Button type="submit" loading={busy === 'range'}>
              Aralık ekle
            </Button>
          </form>
        </Card>

        <Card className="space-y-4">
          <form noValidate onSubmit={addBlockedDate} className="space-y-4">
            <h2 className="text-h3">Tarih kapat</h2>
            <DatePicker
              label="Kapatılacak tarih"
              hint="Bu tarihte slot gösterilmez (izin günü)."
              min={todayKey}
              value={blockDate}
              error={blockError}
              onChange={(event) => {
                setBlockDate(event.target.value)
                setBlockError(undefined)
              }}
            />
            <Button type="submit" variant="secondary" loading={busy === 'block'}>
              Tarihi kapat
            </Button>
          </form>
          {blockedDates.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Kapalı günler">
              {blockedDates.map((dateKey) => {
                const text = dateText.format(fromDateKey(dateKey))
                return (
                  <li
                    key={dateKey}
                    className="flex items-center gap-1 rounded-full bg-line py-1 pl-3 pr-1 text-small"
                  >
                    {text}
                    <button
                      type="button"
                      onClick={() => removeBlockedDate(dateKey)}
                      disabled={busy === dateKey}
                      aria-label={`${text} tarihini yeniden aç`}
                      className="rounded-full p-1 text-muted transition hover:bg-surface hover:text-ink focus-ring disabled:opacity-50"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-h3">
            Haftalık görünüm
            <span className="ml-2 text-body font-normal text-muted">
              {dateText.format(weekStart)} – {dateText.format(weekEnd)}
            </span>
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              aria-label="Önceki hafta"
              onClick={() => setWeekStart(addDays(weekStart, -7))}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setWeekStart(startOfWeek(new Date()))}>
              Bu hafta
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Sonraki hafta"
              onClick={() => setWeekStart(addDays(weekStart, 7))}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
        <WeeklyGrid
          weekStart={weekStart}
          ranges={ranges}
          durationMinutes={duration}
          blockedDates={blockedDates}
          removingId={busy}
          onRemoveRange={removeRange}
        />
      </Card>
    </section>
  )
}
