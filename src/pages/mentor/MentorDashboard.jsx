import { ChevronRight, ExternalLink } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Button, Icon3D, ProgressBar, StatusTag } from '../../components/ui'
import KpiCard from '../../features/admin/KpiCard.jsx'
import DashboardCard, {
  ActionLink,
  DashboardSkeleton,
} from '../../features/dashboard/DashboardCard.jsx'
import { MILESTONE_STATUS, matchProgress } from '../../features/goals/goalProgress.js'
import { approveMilestone } from '../../features/goals/milestoneActions.js'
import {
  addDaysToKey,
  formatDayTitle,
  istanbulDateKey,
  weekStartKey,
} from '../../features/sessions/booking.js'
import {
  formatTimeRange,
  hasStarted,
  sessionFormatters as formatters,
} from '../../features/sessions/sessionFormat.js'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getGoals } from '../../services/goals.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getMilestones } from '../../services/milestones.js'
import { getProfiles } from '../../services/profiles.js'
import { getSessions } from '../../services/sessions.js'
import { fullName } from '../../utils/names.js'

const byTimeAsc = (a, b) => a.scheduled_at.localeCompare(b.scheduled_at)

/* ---------- Veri ---------- */

// Mentorun talepleri, görüşmeleri, hedefleri ve adımları
async function loadMentorDashboard(academyId, mentorId) {
  const [requests, profiles, sessions, goals, milestones] = await Promise.all([
    getRequests(academyId, { mentor_id: mentorId }),
    getProfiles(academyId),
    getSessions(academyId, { mentor_id: mentorId }),
    getGoals(academyId, { mentor_id: mentorId }),
    getMilestones(academyId),
  ])
  return buildMentorDashboard({ requests, profiles, sessions, goals, milestones }, new Date())
}

function buildMentorDashboard({ requests, profiles, sessions, goals, milestones }, now) {
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]))
  const menteeName = (id) => {
    const profile = profileById.get(id)
    return profile ? fullName(profile) : 'Bilinmeyen kullanıcı'
  }

  // Bugün ve bu hafta (Pazartesi–Pazar, İstanbul takvimi) olan görüşmeler; iptaller hariç
  const todayKey = istanbulDateKey(now)
  const weekStart = weekStartKey(now)
  const weekEnd = addDaysToKey(weekStart, 6)
  const weekSessions = sessions
    .filter((session) => session.status !== 'cancelled')
    .map((session) => ({
      ...session,
      dayKey: istanbulDateKey(new Date(session.scheduled_at)),
      menteeName: menteeName(session.mentee_id),
    }))
    .filter((session) => session.dayKey >= weekStart && session.dayKey <= weekEnd)
    .sort(byTimeAsc)

  // Mentee'lerim: aktif eşleşmeler ve her birinin hedef ilerlemesi
  const mentees = requests
    .filter((request) => request.status === 'accepted')
    .map((request) => {
      const profile = profileById.get(request.mentee_id)
      return {
        id: request.mentee_id,
        name: menteeName(request.mentee_id),
        avatarUrl: profile?.avatar_url,
        progress: matchProgress(
          goals.filter((goal) => goal.mentee_id === request.mentee_id),
          milestones,
        ),
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'))

  // Onay bekleyen adımlar: mentorun hedeflerinde mentee'nin "Tamamladım" dediği adımlar
  const goalById = new Map(goals.map((goal) => [goal.id, goal]))
  const pendingApprovals = milestones
    .filter(
      (milestone) =>
        goalById.has(milestone.goal_id) && milestone.status === MILESTONE_STATUS.PENDING_APPROVAL,
    )
    .map((milestone) => {
      const goal = goalById.get(milestone.goal_id)
      return { ...milestone, goalTitle: goal.title, menteeName: menteeName(goal.mentee_id) }
    })
    .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''))

  return {
    now,
    todayKey,
    todayCount: weekSessions.filter((session) => session.dayKey === todayKey).length,
    weekSessions,
    pendingRequestCount: requests.filter((request) => request.status === 'pending').length,
    mentees,
    pendingApprovals,
  }
}

/* ---------- Parçalar ---------- */

// Planlı ve saati gelmemiş görüşmeye katılma linki; saati gelmişse not girme; kapanmışsa durumu
function WeekSessionAction({ session, now }) {
  if (session.status !== 'scheduled') return <StatusTag status={session.status} />
  if (hasStarted(session, now)) {
    return (
      <ActionLink to="/sessions" variant="secondary">
        Not gir<span className="sr-only">: {session.topic}</span>
      </ActionLink>
    )
  }
  if (!session.meeting_url) return <span className="text-small text-muted">Link yok</span>
  return (
    <ActionLink href={session.meeting_url}>
      Katıl<span className="sr-only">: {session.topic}</span>
      <ExternalLink size={14} aria-hidden="true" />
    </ActionLink>
  )
}

function WeekSessionsCard({ sessions, todayKey, now }) {
  return (
    <DashboardCard title="Bu haftaki görüşmeler" icon="calendar" to="/sessions">
      {sessions.length > 0 ? (
        <ul className="divide-y divide-line">
          {sessions.map((session) => (
            <li key={session.id} className="flex items-center gap-3 py-2">
              <time
                dateTime={session.scheduled_at}
                className="w-24 shrink-0 text-small font-bold"
                title={formatters.full.format(new Date(session.scheduled_at))}
              >
                {session.dayKey === todayKey ? 'Bugün' : formatDayTitle(session.dayKey)}
                <span className="block font-normal text-muted">{formatTimeRange(session)}</span>
              </time>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{session.menteeName}</p>
                <p className="truncate text-small text-muted">{session.topic}</p>
              </div>
              <WeekSessionAction session={session} now={now} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-small text-muted">Bu hafta planlı görüşmen yok.</p>
      )}
    </DashboardCard>
  )
}

function MenteesCard({ mentees }) {
  return (
    <DashboardCard title="Mentee'lerim" icon="mentee" to="/goals" linkLabel="Hedeflere git">
      {mentees.length > 0 ? (
        <ul>
          {mentees.map((mentee) => (
            <li key={mentee.id}>
              <Link
                to={`/profile/${mentee.id}`}
                className="-mx-2 flex items-center gap-3 rounded-input px-2 py-2 hover:bg-page focus-ring"
              >
                <Avatar src={mentee.avatarUrl} name={mentee.name} size="sm" />
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block truncate font-bold">{mentee.name}</span>
                  {mentee.progress === null ? (
                    <span className="block text-small text-muted">Henüz hedef adımı yok</span>
                  ) : (
                    <ProgressBar value={mentee.progress} size="sm" label="İlerleme" />
                  )}
                </span>
                <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-small text-muted">
          Henüz mentee&apos;n yok. Kabul ettiğin talepler burada görünecek.
        </p>
      )}
    </DashboardCard>
  )
}

function PendingApprovalsCard({ steps, busyId, onApprove }) {
  return (
    <DashboardCard title="Onay bekleyen adımlar" icon="check-mark" to="/goals">
      {steps.length > 0 ? (
        <ul className="divide-y divide-line">
          {steps.map((step) => (
            <li key={step.id} className="flex flex-wrap items-center gap-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{step.title}</p>
                <p className="truncate text-small text-muted">
                  {step.menteeName} · {step.goalTitle}
                </p>
              </div>
              <div className="flex gap-2">
                <ActionLink to="/goals" variant="ghost">
                  İncele<span className="sr-only">: {step.title}</span>
                </ActionLink>
                <Button size="sm" loading={busyId === step.id} onClick={() => onApprove(step)}>
                  Onayla<span className="sr-only">: {step.title}</span>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-small text-muted">Onay bekleyen adım yok.</p>
      )}
    </DashboardCard>
  )
}

/* ---------- Sayfa ---------- */

export default function MentorDashboard() {
  const { academyId, currentUser } = useAuth()
  const [dashboard, setDashboard] = useState(null)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let ignore = false
    loadMentorDashboard(academyId, currentUser.id)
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

  // Onaylar, kayıtlı veriden yeniler, sonra sonuca göre toast gösterir (Hedefler sayfasıyla aynı akış)
  const approve = async (milestone) => {
    setBusyId(milestone.id)
    try {
      const { warning } = await approveMilestone(academyId, milestone, true)
      setDashboard(await loadMentorDashboard(academyId, currentUser.id))
      if (warning) toast.warning(warning)
      else toast.success('Adım onaylandı.')
    } catch {
      toast.error('İşlem tamamlanamadı. Lütfen tekrar dene.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="flex items-center gap-3 text-h1">
            <Icon3D name="waving-hand" size={40} alt="" loading="eager" />
            Merhaba, {currentUser.first_name}
          </h1>
          {dashboard && <p className="text-muted">{formatters.full.format(dashboard.now)}</p>}
        </div>
        <nav aria-label="Hızlı işlemler" className="flex flex-wrap gap-2">
          <ActionLink to="/mentor/requests">Talepleri incele</ActionLink>
          <ActionLink to="/mentor/availability" variant="ghost">
            Müsaitliğim
          </ActionLink>
          <ActionLink to="/sessions" variant="ghost">
            Görüşmelerim
          </ActionLink>
        </nav>
      </header>

      {!dashboard ? (
        <DashboardSkeleton kpiCount={4} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <KpiCard
              icon="alarm-clock"
              label="Bugünkü görüşme"
              value={dashboard.todayCount}
              to="/sessions"
            />
            <KpiCard
              icon="calendar"
              label="Bu hafta"
              value={dashboard.weekSessions.length}
              hint="İptaller hariç"
              to="/sessions"
            />
            <KpiCard
              icon="envelope"
              label="Bekleyen talep"
              value={dashboard.pendingRequestCount}
              to="/mentor/requests"
            />
            <KpiCard
              icon="hourglass"
              label="Onay bekleyen adım"
              value={dashboard.pendingApprovals.length}
              to="/goals"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <WeekSessionsCard
              sessions={dashboard.weekSessions}
              todayKey={dashboard.todayKey}
              now={dashboard.now}
            />
            <MenteesCard mentees={dashboard.mentees} />
            <PendingApprovalsCard
              steps={dashboard.pendingApprovals}
              busyId={busyId}
              onApprove={approve}
            />
          </div>
        </>
      )}
    </section>
  )
}
