import { CalendarPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, EmptyState, Icon3D, Input, Modal, Skeleton, Tabs } from '../components/ui'
import SessionCard from '../features/sessions/SessionCard.jsx'
import SessionNoteForm from '../features/sessions/SessionNoteForm.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { toast } from '../hooks/useToast.js'
import { notify } from '../services/notifications.js'
import { getProfiles } from '../services/profiles.js'
import { createSessionNote, getSessionNotes } from '../services/sessionNotes.js'
import { getSessionById, getSessions, updateSession } from '../services/sessions.js'
import { ROLES } from '../utils/roles.js'

const fullName = (profile) => `${profile.first_name} ${profile.last_name}`
const byTimeAsc = (a, b) => a.scheduled_at.localeCompare(b.scheduled_at)
const byTimeDesc = (a, b) => b.scheduled_at.localeCompare(a.scheduled_at)

/* ---------- Veri ---------- */

// Kullanıcının görüşmeleri + karşı tarafların adları + görüşme notları
async function loadSessions(academyId, user) {
  const own = user.role === ROLES.MENTOR ? { mentor_id: user.id } : { mentee_id: user.id }
  const [sessions, profiles, notes] = await Promise.all([
    getSessions(academyId, own),
    getProfiles(academyId),
    getSessionNotes(academyId),
  ])
  const ids = new Set(sessions.map((session) => session.id))
  return {
    sessions,
    people: Object.fromEntries(
      profiles.map((profile) => [
        profile.id,
        { id: profile.id, name: fullName(profile), avatarUrl: profile.avatar_url },
      ]),
    ),
    notes: Object.fromEntries(
      notes.filter((note) => ids.has(note.session_id)).map((note) => [note.session_id, note]),
    ),
    now: new Date(),
  }
}

function isWebUrl(text) {
  try {
    return ['http:', 'https:'].includes(new URL(text).protocol)
  } catch {
    return false
  }
}

/* ---------- Parçalar ---------- */

function SessionsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      {[0, 1, 2].map((key) => (
        <Card key={key} padding="sm" className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-input" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </Card>
      ))}
    </div>
  )
}

// Görüşme bazında link (mentor): randevuya mentorun varsayılan linki kopyalanır, burada değiştirilir
function LinkModal({ session, onClose, onSave }) {
  const [value, setValue] = useState(session.meeting_url ?? '')
  const [error, setError] = useState()
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const link = value.trim()
    if (link && !isWebUrl(link)) {
      setError('Geçerli bir bağlantı gir (ör. https://meet.google.com/abc-defg-hij).')
      return
    }
    setSaving(true)
    const done = await onSave(link || null)
    if (!done) setSaving(false)
  }

  return (
    <Modal
      open
      size="sm"
      onClose={saving ? undefined : onClose}
      title="Görüşme linki"
      description={session.topic}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Vazgeç
          </Button>
          <Button type="submit" form="session-link-form" loading={saving}>
            Kaydet
          </Button>
        </>
      }
    >
      <form id="session-link-form" noValidate onSubmit={handleSubmit}>
        <Input
          id="session-link"
          label="Meet / Zoom linki"
          type="url"
          inputMode="url"
          placeholder="https://meet.google.com/abc-defg-hij"
          hint="Boş bırakırsan link kaldırılır."
          value={value}
          error={error}
          onChange={(event) => {
            setValue(event.target.value)
            setError(undefined)
          }}
        />
      </form>
    </Modal>
  )
}

/* ---------- Sayfa ---------- */

export default function Sessions() {
  const { academyId, currentUser } = useAuth()
  const isMentor = currentUser.role === ROLES.MENTOR

  const [data, setData] = useState(null) // { sessions, people, notes, now }
  const [tab, setTab] = useState('upcoming')
  const [noteFor, setNoteFor] = useState(null) // not girilen görüşme
  const [linkFor, setLinkFor] = useState(null) // linki düzenlenen görüşme

  const reload = () =>
    loadSessions(academyId, currentUser)
      .then(setData)
      .catch(() => toast.error('Görüşmeler yüklenemedi. Lütfen sayfayı yenile.'))

  useEffect(() => {
    let ignore = false
    loadSessions(academyId, currentUser)
      .then((result) => {
        if (!ignore) setData(result)
      })
      .catch(() => {
        if (!ignore) toast.error('Görüşmeler yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId, currentUser])

  const header = (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-h1">Görüşmelerim</h1>
      {!isMentor && (
        <Link
          to="/mentee/book"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 font-bold text-on-brand transition hover:brightness-95 focus-ring"
        >
          <CalendarPlus size={18} aria-hidden="true" />
          Randevu al
        </Link>
      )}
    </header>
  )

  if (!data) {
    return (
      <section className="space-y-6">
        {header}
        <SessionsSkeleton />
      </section>
    )
  }

  const { sessions, people, notes, now } = data
  const counterpartOf = (session) => people[isMentor ? session.mentee_id : session.mentor_id]
  // Yaklaşan: planlı görüşmeler (saati geçmiş ama notu girilmemiş olanlar dahil)
  // Geçmiş: tamamlanan, iptal edilen, katılınmayan
  const upcoming = sessions.filter((session) => session.status === 'scheduled').sort(byTimeAsc)
  const past = sessions.filter((session) => session.status !== 'scheduled').sort(byTimeDesc)

  // Kaydetmeden hemen önce: görüşme hâlâ planlı mı? (başka sekmeden kapatılmış olabilir)
  const stillScheduled = async (session) => {
    const current = await getSessionById(academyId, session.id)
    if (current?.status === 'scheduled') return true
    toast.warning('Bu görüşme zaten kapatılmış; liste güncellendi.')
    setNoteFor(null)
    await reload()
    return false
  }

  const notifyMentee = (session, type, message) =>
    notify(academyId, { user_id: session.mentee_id, type, session_id: session.id, message })

  const completeSession = async (note) => {
    const session = noteFor
    try {
      if (!(await stillScheduled(session))) return true
      await createSessionNote(academyId, { session_id: session.id, ...note })
      await updateSession(academyId, session.id, { status: 'completed' })
      await notifyMentee(
        session,
        'session_note',
        `${fullName(currentUser)} "${session.topic}" görüşmesinin notunu ekledi.`,
      )
      toast.success('Görüşme tamamlandı; geçmiş görüşmelere taşındı.')
      setNoteFor(null)
      await reload()
      return true
    } catch {
      toast.error('Görüşme notu kaydedilemedi. Lütfen tekrar dene.')
      return false
    }
  }

  const markNoShow = async () => {
    const session = noteFor
    try {
      if (!(await stillScheduled(session))) return true
      await updateSession(academyId, session.id, { status: 'no_show' })
      await notifyMentee(
        session,
        'session_no_show',
        `"${session.topic}" görüşmesine katılmadın olarak işaretlendi.`,
      )
      toast.success('Görüşme "Katılmadı" olarak kaydedildi.')
      setNoteFor(null)
      await reload()
      return true
    } catch {
      toast.error('Görüşme güncellenemedi. Lütfen tekrar dene.')
      return false
    }
  }

  const saveLink = async (meetingUrl) => {
    const session = linkFor
    try {
      await updateSession(academyId, session.id, { meeting_url: meetingUrl })
      toast.success(meetingUrl ? 'Görüşme linki kaydedildi.' : 'Görüşme linki kaldırıldı.')
      setLinkFor(null)
      await reload()
      return true
    } catch {
      toast.error('Görüşme linki kaydedilemedi. Lütfen tekrar dene.')
      return false
    }
  }

  const renderList = (list, empty) =>
    list.length === 0 ? (
      <Card>{empty}</Card>
    ) : (
      <ul className="space-y-3">
        {list.map((session) => (
          <li key={session.id}>
            <SessionCard
              session={session}
              counterpart={counterpartOf(session)}
              note={notes[session.id]}
              isMentor={isMentor}
              now={now}
              onWriteNote={setNoteFor}
              onEditLink={setLinkFor}
            />
          </li>
        ))}
      </ul>
    )

  const awaitingCount = upcoming.filter((session) => new Date(session.scheduled_at) <= now).length

  return (
    <section className="space-y-6">
      {header}

      {isMentor && awaitingCount > 0 && (
        <p role="status" className="rounded-input bg-warning/15 px-4 py-3 text-small">
          {awaitingCount} görüşmenin notu bekliyor. Görüşme sonrası not girip &quot;Tamamlandı&quot;
          ya da &quot;Katılmadı&quot; olarak kapat.
        </p>
      )}

      <Tabs
        label="Görüşmeler"
        value={tab}
        onChange={setTab}
        items={[
          {
            value: 'upcoming',
            label: 'Yaklaşan',
            count: upcoming.length,
            content: renderList(
              upcoming,
              <EmptyState
                icon={<Icon3D name="calendar" size={64} alt="" />}
                title="Yaklaşan görüşmen yok"
                description={
                  isMentor
                    ? "Mentee'lerin randevu aldığında burada görünecek."
                    : 'Mentorunla bir görüşme planlayabilirsin.'
                }
              />,
            ),
          },
          {
            value: 'past',
            label: 'Geçmiş',
            count: past.length,
            content: renderList(
              past,
              <EmptyState
                icon={<Icon3D name="memo" size={64} alt="" />}
                title="Henüz geçmiş görüşme yok"
                description="Tamamlanan, iptal edilen ve katılınmayan görüşmeler burada listelenir."
              />,
            ),
          },
        ]}
      />

      {noteFor && (
        <SessionNoteForm
          key={noteFor.id}
          session={noteFor}
          counterpartName={counterpartOf(noteFor)?.name ?? 'Mentee'}
          onClose={() => setNoteFor(null)}
          onComplete={completeSession}
          onNoShow={markNoShow}
        />
      )}
      {linkFor && (
        <LinkModal
          key={linkFor.id}
          session={linkFor}
          onClose={() => setLinkFor(null)}
          onSave={saveLink}
        />
      )}
    </section>
  )
}
