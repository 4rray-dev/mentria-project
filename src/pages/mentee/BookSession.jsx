import { ExternalLink, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  Icon3D,
  Input,
  Modal,
  Select,
  Skeleton,
  Textarea,
} from '../../components/ui'
import { DEFAULT_SESSION_DURATION } from '../../features/availability/slots.js'
import SlotPicker from '../../features/sessions/SlotPicker.jsx'
import {
  BOOKING_WEEKS,
  LATE_CANCEL_HOURS,
  MAX_NOTE_LENGTH,
  MAX_TOPIC_LENGTH,
  addDaysToKey,
  buildWeek,
  formatSessionTime,
  formatWeekRange,
  hoursUntil,
  slotProblem,
  weekStartKey,
} from '../../features/sessions/booking.js'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getAvailabilitySlots } from '../../services/availabilitySlots.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { notify } from '../../services/notifications.js'
import { getMentors } from '../../services/profiles.js'
import {
  createSession,
  getSessionById,
  getSessions,
  updateSession,
} from '../../services/sessions.js'
import { fullName } from '../../utils/names.js'

const FIELD_IDS = { topic: 'booking-topic' }
const byTime = (a, b) => a.scheduled_at.localeCompare(b.scheduled_at)
const isLate = (session, now) => hoursUntil(session.scheduled_at, now) < LATE_CANCEL_HOURS

/* ---------- Veri ---------- */

// Mentee'nin eşleştiği mentorlar (müsaitlik + görüşme süresi + kapalı günler) ve bu mentorların görüşmeleri
async function loadBooking(academyId, menteeId) {
  const matches = await getRequests(academyId, { mentee_id: menteeId, status: 'accepted' })
  const now = new Date()
  if (matches.length === 0) return { mentors: [], sessions: [], now }

  const mentorIds = new Set(matches.map((match) => match.mentor_id))
  const [profiles, details, ranges, sessions] = await Promise.all([
    getMentors(academyId),
    getMentorDetails(academyId),
    getAvailabilitySlots(academyId),
    getSessions(academyId),
  ])

  const mentors = profiles
    .filter((profile) => mentorIds.has(profile.id))
    .map((profile) => {
      const detail = details.find((item) => item.profile_id === profile.id)
      return {
        id: profile.id,
        name: fullName(profile),
        avatarUrl: profile.avatar_url,
        duration: detail?.session_duration_minutes ?? DEFAULT_SESSION_DURATION,
        blockedDates: detail?.blocked_dates ?? [],
        meetingUrl: detail?.meeting_url ?? null,
        ranges: ranges.filter((range) => range.mentor_id === profile.id),
      }
    })

  return {
    mentors,
    // Dolu saatler için mentorların tüm görüşmeleri, "Yaklaşan görüşmelerim" için mentee'ninkiler
    sessions: sessions.filter(
      (session) => mentorIds.has(session.mentor_id) || session.mentee_id === menteeId,
    ),
    now,
  }
}

// Kaydetmeden hemen önce güncel veriyle kontrol: eşleşme sürüyor mu, slot hâlâ boş mu?
async function checkSlot(academyId, { menteeId, mentorId, startsAt, ignoreSessionId }) {
  const [matches, details, ranges, sessions] = await Promise.all([
    getRequests(academyId, { mentee_id: menteeId, mentor_id: mentorId, status: 'accepted' }),
    getMentorDetails(academyId, { profile_id: mentorId }),
    getAvailabilitySlots(academyId, { mentor_id: mentorId }),
    getSessions(academyId, { mentor_id: mentorId }),
  ])
  if (matches.length === 0) return { problem: 'Bu mentorla eşleşmen sona ermiş.' }

  const detail = details[0]
  const duration = detail?.session_duration_minutes ?? DEFAULT_SESSION_DURATION
  const problem = slotProblem({
    startsAt,
    ranges,
    durationMinutes: duration,
    blockedDates: detail?.blocked_dates ?? [],
    sessions,
    now: new Date(),
    ignoreSessionId,
  })
  return { problem, duration, meetingUrl: detail?.meeting_url ?? null }
}

/* ---------- Parçalar ---------- */

function BookingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3" aria-busy="true">
      <Card className="space-y-3 lg:col-span-2">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-48 w-full" />
      </Card>
      <Card className="space-y-3">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-24 w-full" />
      </Card>
    </div>
  )
}

function LateWarning({ children }) {
  return (
    <p className="flex items-start gap-2 rounded-input bg-warning/15 px-3 py-2 text-small">
      <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

function UpcomingSessions({
  sessions,
  mentorName,
  canReschedule,
  now,
  onReschedule,
  onCancel,
  busyId,
}) {
  if (sessions.length === 0) {
    return <p className="text-muted">Planlanmış görüşmen yok.</p>
  }

  return (
    <ul className="space-y-3">
      {sessions.map((session) => (
        <li key={session.id}>
          <Card
            as="article"
            padding="sm"
            className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
          >
            <div className="min-w-0 space-y-1">
              <p className="font-bold">{formatSessionTime(session.scheduled_at)}</p>
              <p className="text-small text-muted">
                {mentorName(session.mentor_id)} ·{' '}
                {session.duration_minutes ?? DEFAULT_SESSION_DURATION} dk · {session.topic}
              </p>
              {session.meeting_url ? (
                <a
                  href={session.meeting_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link inline-flex items-center gap-1 text-small"
                >
                  Görüşme linki
                  <ExternalLink size={14} aria-hidden="true" />
                  <span className="sr-only">(yeni sekmede açılır)</span>
                </a>
              ) : (
                <p className="text-small text-muted">Görüşme linkini mentorun ekleyecek.</p>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {canReschedule(session) && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busyId === session.id}
                  onClick={() => onReschedule(session)}
                >
                  Yeniden planla
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                disabled={busyId === session.id}
                onClick={() => onCancel(session)}
              >
                İptal et
              </Button>
            </div>
          </Card>
          {isLate(session, now) && (
            <p className="mt-1 px-1 text-small text-muted">
              Görüşmeye {LATE_CANCEL_HOURS} saatten az kaldı.
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}

function CancelModal({ session, mentorName, now, loading, onClose, onConfirm }) {
  return (
    <Modal
      open={Boolean(session)}
      onClose={loading ? undefined : onClose}
      size="sm"
      title="Görüşme iptal edilsin mi?"
      description={
        session ? `${mentorName} · ${formatSessionTime(session.scheduled_at)}` : undefined
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Vazgeç
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            İptal et
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-small">
        {session && isLate(session, now) && (
          <LateWarning>
            Görüşmeye {LATE_CANCEL_HOURS} saatten az kaldı. Son dakika iptali mentorunun planını
            bozabilir.
          </LateWarning>
        )}
        <p className="text-muted">Mentoruna bildirim gider ve bu saat yeniden boşa çıkar.</p>
      </div>
    </Modal>
  )
}

/* ---------- Sayfa ---------- */

export default function BookSession() {
  const { academyId, currentUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const topicRef = useRef(null)

  const [data, setData] = useState(null) // { mentors, sessions, now }
  const [mentorId, setMentorId] = useState(searchParams.get('mentor') ?? '')
  const [weekIndex, setWeekIndex] = useState(0)
  const [selected, setSelected] = useState(null) // { startsAt, mentorId }
  const [topic, setTopic] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [rescheduling, setRescheduling] = useState(null) // yeniden planlanan görüşme
  const [cancelling, setCancelling] = useState(null) // iptal edilecek görüşme
  const [busyId, setBusyId] = useState(null)

  const reload = () =>
    loadBooking(academyId, currentUser.id)
      .then(setData)
      .catch(() => toast.error('Görüşme bilgileri yüklenemedi. Lütfen sayfayı yenile.'))

  // Ana sayfadaki "Yeniden planla" ?reschedule=<görüşme id> ile gelir: görüşme doğrudan
  // yeniden planlama modunda açılır (listedeki "Yeniden planla" butonuyla aynı)
  const [rescheduleId] = useState(() => searchParams.get('reschedule'))

  useEffect(() => {
    let ignore = false
    loadBooking(academyId, currentUser.id)
      .then((result) => {
        if (ignore) return
        setData(result)
        if (!rescheduleId) return
        const session = result.sessions.find(
          (item) =>
            item.id === rescheduleId &&
            item.mentee_id === currentUser.id &&
            item.status === 'scheduled' &&
            new Date(item.scheduled_at) > result.now &&
            result.mentors.some((mentor) => mentor.id === item.mentor_id),
        )
        if (session) {
          setRescheduling(session)
          setMentorId(session.mentor_id)
          setTopic(session.topic)
          setNote(session.mentee_note ?? '')
        } else {
          toast.warning('Bu görüşme artık yeniden planlanamaz.')
        }
      })
      .catch(() => {
        if (!ignore) toast.error('Görüşme bilgileri yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId, currentUser.id, rescheduleId])

  const title = <h1 className="text-h1">Randevu Al</h1>

  if (!data) {
    return (
      <section className="space-y-6">
        {title}
        <BookingSkeleton />
      </section>
    )
  }

  const { mentors, sessions, now } = data

  // Eşleşmesi olmayan mentee randevu alamaz (docs/sayfa-haritasi.md)
  if (mentors.length === 0) {
    return (
      <section className="space-y-6">
        {title}
        <Card>
          <EmptyState
            icon={<Icon3D name="calendar" size={64} alt="" />}
            title="Önce bir mentorla eşleşmelisin"
            description="Randevu alabilmek için bir mentorun talebini kabul etmesi gerekiyor."
            action={
              <Link
                to="/mentee/mentors"
                className="inline-flex h-11 items-center rounded-full bg-brand px-6 font-bold text-on-brand transition hover:brightness-95 focus-ring"
              >
                Mentor bul
              </Link>
            }
          />
        </Card>
      </section>
    )
  }

  const mentor = mentors.find((item) => item.id === mentorId) ?? mentors[0]
  const mentorName = (id) => mentors.find((item) => item.id === id)?.name ?? 'Mentor'
  const baseWeek = weekStartKey(now)
  const startKey = addDaysToKey(baseWeek, weekIndex * 7)
  const days = buildWeek({
    startKey,
    ranges: mentor.ranges,
    durationMinutes: mentor.duration,
    blockedDates: mentor.blockedDates,
    sessions: sessions.filter((session) => session.mentor_id === mentor.id),
    now,
    ignoreSessionId: rescheduling?.id,
  })
  const upcoming = sessions
    .filter(
      (session) =>
        session.mentee_id === currentUser.id &&
        session.status === 'scheduled' &&
        new Date(session.scheduled_at) > now,
    )
    .sort(byTime)
  const selectedSlot = selected?.mentorId === mentor.id ? selected.startsAt : null

  const resetForm = () => {
    setSelected(null)
    setTopic('')
    setNote('')
    setErrors({})
    setRescheduling(null)
    // Ana sayfadan gelen ?reschedule parametresi temizlenir; sayfa yenilenince mod tekrar açılmaz
    if (searchParams.has('reschedule')) {
      setSearchParams(
        (params) => {
          params.delete('reschedule')
          return params
        },
        { replace: true },
      )
    }
  }

  const changeMentor = (id) => {
    setMentorId(id)
    setWeekIndex(0)
    setSelected(null)
    setErrors({})
  }

  const startReschedule = (session) => {
    setRescheduling(session)
    setMentorId(session.mentor_id)
    setWeekIndex(0)
    setSelected(null)
    setTopic(session.topic)
    setNote(session.mentee_note ?? '')
    setErrors({})
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {
      slot: selectedSlot ? undefined : 'Takvimden bir saat seç.',
      topic: topic.trim() ? undefined : 'Konu başlığını yaz.',
    }
    setErrors(nextErrors)
    if (nextErrors.topic) topicRef.current?.focus()
    if (nextErrors.slot || nextErrors.topic) return

    setSaving(true)
    try {
      const check = await checkSlot(academyId, {
        menteeId: currentUser.id,
        mentorId: mentor.id,
        startsAt: selectedSlot,
        ignoreSessionId: rescheduling?.id,
      })
      if (check.problem) {
        setErrors({ slot: check.problem })
        setSelected(null)
        await reload()
        return
      }

      const changes = {
        scheduled_at: selectedSlot,
        duration_minutes: check.duration,
        topic: topic.trim(),
        mentee_note: note.trim() || null,
      }
      const when = formatSessionTime(selectedSlot)
      const me = fullName(currentUser)

      if (rescheduling) {
        const current = await getSessionById(academyId, rescheduling.id)
        if (current?.status !== 'scheduled') {
          toast.warning('Bu görüşme artık planlı değil; liste güncellendi.')
          resetForm()
          await reload()
          return
        }
        await updateSession(academyId, rescheduling.id, changes)
        await notify(academyId, {
          user_id: mentor.id,
          type: 'session_rescheduled',
          message: `${me} "${changes.topic}" görüşmesini ${when} saatine taşıdı.`,
        })
        toast.success(`Görüşme ${when} saatine taşındı.`)
      } else {
        await createSession(academyId, {
          mentor_id: mentor.id,
          mentee_id: currentUser.id,
          ...changes,
          meeting_url: check.meetingUrl,
          status: 'scheduled',
        })
        await notify(academyId, {
          user_id: mentor.id,
          type: 'session_scheduled',
          message: `${me} ${when} için görüşme oluşturdu: ${changes.topic}`,
        })
        toast.success(`Randevun oluşturuldu: ${when}`)
      }

      resetForm()
      await reload()
    } catch {
      toast.error('Randevu kaydedilemedi. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = async () => {
    const session = cancelling
    setBusyId(session.id)
    try {
      const current = await getSessionById(academyId, session.id)
      if (current?.status !== 'scheduled') {
        toast.warning('Bu görüşme artık planlı değil; liste güncellendi.')
      } else {
        await updateSession(academyId, session.id, { status: 'cancelled' })
        await notify(academyId, {
          user_id: session.mentor_id,
          type: 'session_cancelled',
          message: `${fullName(currentUser)} ${formatSessionTime(session.scheduled_at)} görüşmesini iptal etti.`,
        })
        toast.success('Görüşme iptal edildi.')
      }
      if (rescheduling?.id === session.id) resetForm()
      setCancelling(null)
      await reload()
    } catch {
      toast.error('Görüşme iptal edilemedi. Lütfen tekrar dene.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="space-y-6">
      <header className="space-y-4">
        {title}
        <div className="flex flex-wrap items-center gap-3">
          <Avatar name={mentor.name} src={mentor.avatarUrl} />
          <p>
            Mentorun: <span className="font-bold">{mentor.name}</span>
            <span className="text-muted"> · {mentor.duration} dk görüşmeler</span>
          </p>
        </div>
        {mentors.length > 1 && (
          <Select
            label="Mentor"
            className="max-w-xs"
            value={mentor.id}
            disabled={Boolean(rescheduling)}
            options={mentors.map((item) => ({ value: item.id, label: item.name }))}
            onChange={(event) => changeMentor(event.target.value)}
          />
        )}
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          {mentor.ranges.length === 0 ? (
            <EmptyState
              icon={<Icon3D name="calendar" size={64} alt="" />}
              title="Mentorun henüz müsait saat eklememiş"
              description="Mentorun müsaitlik tanımladığında boş saatler burada görünecek."
            />
          ) : (
            <SlotPicker
              days={days}
              weekLabel={formatWeekRange(startKey)}
              selected={selectedSlot}
              onSelect={(slot) => {
                setSelected({ startsAt: slot.startsAt, mentorId: mentor.id })
                setErrors((prev) => ({ ...prev, slot: undefined }))
              }}
              canPrev={weekIndex > 0}
              canNext={weekIndex < BOOKING_WEEKS - 1}
              onPrev={() => setWeekIndex(weekIndex - 1)}
              onNext={() => setWeekIndex(weekIndex + 1)}
            />
          )}
        </Card>

        <Card>
          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-h3">{rescheduling ? 'Yeniden planla' : 'Görüşme bilgileri'}</h2>

            {rescheduling && (
              <div className="space-y-2 text-small">
                <p>
                  <span className="text-muted">Şu anki saat: </span>
                  {formatSessionTime(rescheduling.scheduled_at)}
                </p>
                {isLate(rescheduling, now) && (
                  <LateWarning>
                    Görüşmeye {LATE_CANCEL_HOURS} saatten az kaldı. Saati değiştirirsen mentorunu
                    ayrıca haber vermeyi unutma.
                  </LateWarning>
                )}
              </div>
            )}

            <div className="space-y-1" aria-live="polite">
              {selectedSlot ? (
                <>
                  <p className="font-bold">{formatSessionTime(selectedSlot)}</p>
                  <p className="text-small text-muted">{mentor.duration} dakika</p>
                </>
              ) : (
                <p className="text-small text-muted">Takvimden bir saat seç.</p>
              )}
              {errors.slot && (
                <p role="alert" className="text-small text-danger">
                  {errors.slot}
                </p>
              )}
            </div>

            <Input
              ref={topicRef}
              id={FIELD_IDS.topic}
              label="Konu başlığı"
              required
              maxLength={MAX_TOPIC_LENGTH}
              placeholder="ör. Portfolyo incelemesi"
              value={topic}
              error={errors.topic}
              onChange={(event) => {
                setTopic(event.target.value)
                if (errors.topic) setErrors((prev) => ({ ...prev, topic: undefined }))
              }}
            />
            <Textarea
              label="Not (opsiyonel)"
              rows={3}
              maxLength={MAX_NOTE_LENGTH}
              hint={`Mentorunun önceden bilmesini istediğin bir şey var mı? · ${note.length} / ${MAX_NOTE_LENGTH}`}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />

            <div className="flex flex-wrap gap-2">
              <Button type="submit" loading={saving} fullWidth={!rescheduling}>
                {rescheduling ? 'Yeni saati kaydet' : 'Randevuyu oluştur'}
              </Button>
              {rescheduling && (
                <Button variant="ghost" onClick={resetForm} disabled={saving}>
                  Vazgeç
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>

      <section className="space-y-3" aria-labelledby="upcoming-title">
        <h2 id="upcoming-title" className="text-h3">
          Yaklaşan görüşmelerim
        </h2>
        <UpcomingSessions
          sessions={upcoming}
          mentorName={mentorName}
          canReschedule={(session) => mentors.some((item) => item.id === session.mentor_id)}
          now={now}
          busyId={busyId}
          onReschedule={startReschedule}
          onCancel={setCancelling}
        />
      </section>

      <CancelModal
        session={cancelling}
        mentorName={cancelling ? mentorName(cancelling.mentor_id) : ''}
        now={now}
        loading={Boolean(cancelling) && busyId === cancelling.id}
        onClose={() => setCancelling(null)}
        onConfirm={handleCancel}
      />
    </section>
  )
}
