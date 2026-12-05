import { CalendarPlus, ExternalLink, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Avatar, Card, EmptyState, Icon3D, ProgressBar, StatusTag } from '../../components/ui'
import { DEFAULT_SESSION_DURATION } from '../../features/availability/slots.js'
import DashboardCard, {
  ActionLink,
  DashboardSkeleton,
} from '../../features/dashboard/DashboardCard.jsx'
import { goalProgress, isOpen, isOverdue } from '../../features/goals/goalProgress.js'
import { ONBOARDING_PATH, needsOnboarding } from '../../features/onboarding/onboarding.js'
import { istanbulDateKey } from '../../features/sessions/booking.js'
import {
  formatTimeRange,
  sessionFormatters as formatters,
} from '../../features/sessions/sessionFormat.js'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getGoals } from '../../services/goals.js'
import { getMenteeDetails } from '../../services/menteeDetails.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getMilestones } from '../../services/milestones.js'
import { getProfiles } from '../../services/profiles.js'
import { getSessionNotes } from '../../services/sessionNotes.js'
import { getSessions } from '../../services/sessions.js'
import { fullName } from '../../utils/names.js'

const DAY_MS = 24 * 60 * 60 * 1000
const MINUTE_MS = 60 * 1000
const PENDING_STEP_LIMIT = 5

const byTimeAsc = (a, b) => a.scheduled_at.localeCompare(b.scheduled_at)
const byTimeDesc = (a, b) => b.scheduled_at.localeCompare(a.scheduled_at)
const byDueDate = (a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')

const sessionEnd = (session) =>
  new Date(session.scheduled_at).getTime() +
  (session.duration_minutes ?? DEFAULT_SESSION_DURATION) * MINUTE_MS

/* ---------- Veri ---------- */

// Mentee'nin eşleşmeleri (eşleşme = 'accepted' talep), görüşmeleri, notları, hedefleri ve adımları.
// İlk girişte (profil kaydı yoksa) yalnızca { needsOnboarding: true } döner.
async function loadMenteeDashboard(academyId, menteeId) {
  const [menteeDetails, requests, profiles, mentorDetails, sessions, notes, goals, milestones] =
    await Promise.all([
      getMenteeDetails(academyId, { profile_id: menteeId }),
      getRequests(academyId, { mentee_id: menteeId, status: 'accepted' }),
      getProfiles(academyId),
      getMentorDetails(academyId),
      getSessions(academyId, { mentee_id: menteeId }),
      getSessionNotes(academyId),
      getGoals(academyId, { mentee_id: menteeId }),
      getMilestones(academyId),
    ])
  if (needsOnboarding(menteeDetails[0])) return { needsOnboarding: true }
  return buildMenteeDashboard(
    { requests, profiles, mentorDetails, sessions, notes, goals, milestones },
    new Date(),
  )
}

function buildMenteeDashboard(data, now) {
  const { requests, profiles, mentorDetails, sessions, notes, goals, milestones } = data
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]))
  const todayKey = istanbulDateKey(now)

  const mentors = requests
    .map((request) => profileById.get(request.mentor_id))
    .filter(Boolean)
    .map((profile) => ({
      id: profile.id,
      name: fullName(profile),
      avatarUrl: profile.avatar_url,
      title: mentorDetails.find((detail) => detail.profile_id === profile.id)?.title ?? '',
    }))
  const mentorName = (id) => mentors.find((mentor) => mentor.id === id)?.name ?? 'Mentor'

  // Sıradaki görüşme: bitmemiş ilk planlı görüşme
  const nextSession =
    sessions
      .filter((session) => session.status === 'scheduled' && sessionEnd(session) > now.getTime())
      .sort(byTimeAsc)[0] ?? null

  // Son görüşme notu: notu girilmiş en son tamamlanan görüşme
  const noteBySession = new Map(notes.map((note) => [note.session_id, note]))
  const lastSession = sessions
    .filter((session) => session.status === 'completed' && noteBySession.has(session.id))
    .sort(byTimeDesc)[0]

  // Aktif hedefler: mevcut mentorlarla olan ve henüz tamamlanmamış hedefler
  const mentorIds = new Set(mentors.map((mentor) => mentor.id))
  const activeGoals = goals
    .filter((goal) => mentorIds.has(goal.mentor_id))
    .map((goal) => {
      const steps = milestones.filter((milestone) => milestone.goal_id === goal.id)
      return { ...goal, steps, progress: goalProgress(steps) }
    })
    .filter((goal) => goal.progress < 100)

  // Bekleyen adımlar: aktif hedeflerdeki açık adımlar, son tarihi en yakın olan önce
  const pendingSteps = activeGoals
    .flatMap((goal) =>
      goal.steps.filter(isOpen).map((step) => ({ ...step, goalTitle: goal.title })),
    )
    .sort(byDueDate)
    .slice(0, PENDING_STEP_LIMIT)

  return {
    todayKey,
    mentors,
    nextSession: nextSession && { ...nextSession, mentorName: mentorName(nextSession.mentor_id) },
    lastNote: lastSession && {
      session: lastSession,
      mentorName: mentorName(lastSession.mentor_id),
      note: noteBySession.get(lastSession.id),
    },
    activeGoals,
    pendingSteps,
  }
}

// "Gecikti", "Bugün", "Yarın", "3 gün"
function dueLabel(step, todayKey) {
  if (isOverdue(step, todayKey)) return 'Gecikti'
  if (!step.due_date) return null
  const days = Math.round(
    (new Date(`${step.due_date}T00:00:00Z`) - new Date(`${todayKey}T00:00:00Z`)) / DAY_MS,
  )
  if (days === 0) return 'Bugün'
  if (days === 1) return 'Yarın'
  return `${days} gün`
}

/* ---------- Parçalar ---------- */

function NextSessionCard({ session }) {
  return (
    <DashboardCard title="Sıradaki görüşme" icon="calendar" to="/sessions">
      {session ? (
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-h3">{session.topic}</p>
            <p>
              <time dateTime={session.scheduled_at}>
                {formatters.full.format(new Date(session.scheduled_at))} ·{' '}
                {formatTimeRange(session)}
              </time>
            </p>
            <p className="text-small text-muted">{session.mentorName} ile</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {session.meeting_url ? (
              <ActionLink href={session.meeting_url}>
                Görüşmeye katıl
                <ExternalLink size={14} aria-hidden="true" />
              </ActionLink>
            ) : (
              <p className="text-small text-muted">Görüşme linki henüz eklenmedi.</p>
            )}
            <ActionLink to={`/mentee/book?reschedule=${session.id}`} variant="ghost">
              Yeniden planla
            </ActionLink>
          </div>
        </div>
      ) : (
        <EmptyState
          className="py-6"
          title="Planlı görüşmen yok"
          description="Mentorunla yeni bir görüşme planlayabilirsin."
          action={<ActionLink to="/mentee/book">Randevu al</ActionLink>}
        />
      )}
    </DashboardCard>
  )
}

function MentorsCard({ mentors }) {
  return (
    <DashboardCard title="Mentorum" icon="mentor">
      <ul className="space-y-4">
        {mentors.map((mentor) => (
          <li key={mentor.id} className="flex flex-wrap items-center gap-3">
            <Avatar src={mentor.avatarUrl} name={mentor.name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{mentor.name}</p>
              {mentor.title && <p className="truncate text-small text-muted">{mentor.title}</p>}
            </div>
            <div className="flex gap-2">
              <ActionLink to={`/mentee/book?mentor=${mentor.id}`}>
                Randevu al<span className="sr-only">: {mentor.name}</span>
              </ActionLink>
              <ActionLink to={`/profile/${mentor.id}`} variant="ghost">
                Profil<span className="sr-only">: {mentor.name}</span>
              </ActionLink>
            </div>
          </li>
        ))}
      </ul>
    </DashboardCard>
  )
}

function ActiveGoalsCard({ goals }) {
  return (
    <DashboardCard title="Aktif hedeflerim" icon="bullseye" to="/goals">
      {goals.length > 0 ? (
        <ul className="space-y-4">
          {goals.map((goal) => (
            <li key={goal.id}>
              <ProgressBar value={goal.progress} label={goal.title} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-small text-muted">
          Aktif hedefin yok. Mentorun hedef eklediğinde burada görünecek.
        </p>
      )}
    </DashboardCard>
  )
}

function PendingStepsCard({ steps, todayKey }) {
  return (
    <DashboardCard title="Bekleyen adımlar" icon="hourglass" to="/goals">
      {steps.length > 0 ? (
        <ul className="divide-y divide-line">
          {steps.map((step) => {
            const label = dueLabel(step, todayKey)
            return (
              <li key={step.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="truncate font-bold">{step.title}</p>
                  <p className="truncate text-small text-muted">{step.goalTitle}</p>
                </div>
                {label &&
                  (label === 'Gecikti' ? (
                    <StatusTag label={label} tone="danger" />
                  ) : (
                    <span className="shrink-0 text-small text-muted">{label}</span>
                  ))}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-small text-muted">Bekleyen adımın yok.</p>
      )}
    </DashboardCard>
  )
}

function LastNoteCard({ lastNote, className }) {
  return (
    <DashboardCard title="Son görüşme notu" icon="memo" to="/sessions" className={className}>
      {lastNote ? (
        <div className="space-y-3">
          <p className="text-small text-muted">
            <time dateTime={lastNote.session.scheduled_at}>
              {formatters.full.format(new Date(lastNote.session.scheduled_at))}
            </time>{' '}
            · {lastNote.mentorName} · {lastNote.session.topic}
          </p>
          <p className="line-clamp-4 whitespace-pre-line">{lastNote.note.content}</p>
          {lastNote.note.action_items && (
            <div className="rounded-input bg-page px-4 py-3 text-small">
              <p className="font-bold">Ödev / aksiyon</p>
              <p className="whitespace-pre-line">{lastNote.note.action_items}</p>
            </div>
          )}
        </div>
      ) : (
        <p className="text-small text-muted">
          Tamamlanan ilk görüşmenden sonra mentorunun notu burada görünecek.
        </p>
      )}
    </DashboardCard>
  )
}

/* ---------- Sayfa ---------- */

export default function MenteeDashboard() {
  const { academyId, currentUser } = useAuth()
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    let ignore = false
    loadMenteeDashboard(academyId, currentUser.id)
      .then((result) => {
        if (!ignore) setDashboard(result)
      })
      .catch(() => {
        if (!ignore) toast.error('Ana sayfa yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId, currentUser.id])

  // İlk giriş: önce onboarding akışı (FE-33)
  if (dashboard?.needsOnboarding) return <Navigate to={ONBOARDING_PATH} replace />

  const hasMentor = dashboard?.mentors.length > 0

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="flex items-center gap-3 text-h1">
            <Icon3D name="waving-hand" size={40} alt="" loading="eager" />
            Merhaba, {currentUser.first_name}
          </h1>
          <p className="text-muted">Bugün neye odaklanıyoruz?</p>
        </div>
        {hasMentor && (
          <nav aria-label="Hızlı işlemler" className="flex flex-wrap gap-2">
            <ActionLink to="/mentee/book">
              <CalendarPlus size={16} aria-hidden="true" />
              Randevu al
            </ActionLink>
            <ActionLink to="/sessions" variant="ghost">
              Görüşmelerim
            </ActionLink>
            <ActionLink to="/goals" variant="ghost">
              Hedeflerim
            </ActionLink>
          </nav>
        )}
      </header>

      {!dashboard ? (
        <DashboardSkeleton />
      ) : !hasMentor ? (
        <Card>
          <EmptyState
            icon={<Icon3D name="compass" size={64} alt="" />}
            title="Henüz bir mentorun yok"
            description="Hedeflerine uygun bir mentor bul ve mentorluk talebi gönder."
            action={
              <ActionLink to="/mentee/mentors">
                <Search size={16} aria-hidden="true" />
                Mentor bul
              </ActionLink>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <NextSessionCard session={dashboard.nextSession} />
          <MentorsCard mentors={dashboard.mentors} />
          <ActiveGoalsCard goals={dashboard.activeGoals} />
          <PendingStepsCard steps={dashboard.pendingSteps} todayKey={dashboard.todayKey} />
          <LastNoteCard lastNote={dashboard.lastNote} className="lg:col-span-2" />
        </div>
      )}
    </section>
  )
}
