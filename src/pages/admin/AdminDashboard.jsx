import { ArrowRight, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Card, EmptyState, Icon3D, Skeleton } from '../../components/ui'
import KpiCard from '../../features/admin/KpiCard.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getMilestones } from '../../services/milestones.js'
import { getProfiles } from '../../services/profiles.js'
import { getSessions } from '../../services/sessions.js'
import { ROLES, ROLE_LABELS } from '../../utils/roles.js'

const DAY_MS = 24 * 60 * 60 * 1000
const INACTIVE_DAYS = 14 // bu kadar gündür görüşme yapmayan mentee "dikkat gerektirir"
const ACTIVITY_LIMIT = 8

const relativeTime = new Intl.RelativeTimeFormat('tr', { numeric: 'auto' })
const monthName = new Intl.DateTimeFormat('tr', { month: 'long' })

const fullName = (profile) => `${profile.first_name} ${profile.last_name}`

/* ---------- Veri ---------- */

// Tüm veriler kullanıcının kendi akademisinden gelir: servisler academyId ile filtreler.
async function loadDashboardData(academyId) {
  const [profiles, mentorDetails, requests, sessions, milestones] = await Promise.all([
    getProfiles(academyId),
    getMentorDetails(academyId),
    getRequests(academyId),
    getSessions(academyId),
    getMilestones(academyId),
  ])
  return { profiles, mentorDetails, requests, sessions, milestones }
}

// Hedef başına tamamlanan adım oranının ortalaması (%).
// Adımlarda henüz durum bilgisi yok (FE-26 ile gelecek); yoksa null döner ve kartta "—" görünür.
function averageGoalCompletion(milestones) {
  const tracked = milestones.filter((milestone) => typeof milestone.status === 'string')
  if (tracked.length === 0) return null

  const byGoal = new Map()
  for (const milestone of tracked) {
    const stats = byGoal.get(milestone.goal_id) ?? { done: 0, total: 0 }
    stats.total += 1
    if (milestone.status === 'done') stats.done += 1
    byGoal.set(milestone.goal_id, stats)
  }

  const ratios = [...byGoal.values()].map(({ done, total }) => done / total)
  return Math.round((ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length) * 100)
}

/**
 * Ham veriden dashboard'da gösterilen her şeyi hesaplar.
 * Eşleşme = kabul edilmiş mentorluk talebi (FE-14'teki mentee sayısıyla aynı mantık).
 */
function buildDashboard({ profiles, mentorDetails, requests, sessions, milestones }, now) {
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]))
  const mentors = profiles.filter((profile) => profile.role === ROLES.MENTOR)
  const mentees = profiles.filter((profile) => profile.role === ROLES.MENTEE)
  const accepted = requests.filter((request) => request.status === 'accepted')

  const matchedMenteeIds = new Set(accepted.map((request) => request.mentee_id))
  const activeMentorIds = new Set(accepted.map((request) => request.mentor_id))
  const matchedMentees = mentees.filter((mentee) => matchedMenteeIds.has(mentee.id))

  // Bu ay yapılan / planlanan görüşmeler (iptaller hariç)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const sessionsThisMonth = sessions.filter((session) => {
    const date = new Date(session.scheduled_at)
    return session.status !== 'cancelled' && date >= monthStart && date < nextMonthStart
  })

  // Dikkat: eşleşmiş ama 14 gündür (ya da hiç) görüşme yapmamış mentee'ler
  const completedPast = sessions.filter(
    (session) => session.status === 'completed' && new Date(session.scheduled_at) <= now,
  )
  const inactiveMentees = matchedMentees
    .map((mentee) => {
      const dates = completedPast
        .filter((session) => session.mentee_id === mentee.id)
        .map((session) => new Date(session.scheduled_at).getTime())
      const last = dates.length > 0 ? Math.max(...dates) : null
      const days = last === null ? null : Math.floor((now.getTime() - last) / DAY_MS)
      return { profile: mentee, days }
    })
    .filter(({ days }) => days === null || days >= INACTIVE_DAYS)
    .sort((a, b) => (b.days ?? Infinity) - (a.days ?? Infinity))

  // Dikkat: kontenjanı dolan mentorlar
  const fullMentors = mentors
    .map((mentor) => {
      const capacity =
        mentorDetails.find((detail) => detail.profile_id === mentor.id)?.max_mentees ?? 0
      const menteeCount = accepted.filter((request) => request.mentor_id === mentor.id).length
      return { profile: mentor, capacity, menteeCount }
    })
    .filter(({ capacity, menteeCount }) => capacity > 0 && menteeCount >= capacity)

  // Son aktiviteler: yeni kayıt, yeni eşleşme, tamamlanan görüşme
  const activities = [
    ...mentors.concat(mentees).map((profile) => ({
      id: `register-${profile.id}`,
      type: 'register',
      date: profile.created_at,
      text: `${fullName(profile)} ${ROLE_LABELS[profile.role].toLocaleLowerCase('tr')} olarak katıldı`,
      to: `/profile/${profile.id}`,
    })),
    // Talepte ayrı bir "kabul tarihi" yok; eşleşme tarihi olarak talep tarihi kullanılıyor
    ...accepted.map((request) => {
      const mentee = profileById.get(request.mentee_id)
      const mentor = profileById.get(request.mentor_id)
      return {
        id: `match-${request.id}`,
        type: 'match',
        date: request.created_at,
        text: `${mentee ? fullName(mentee) : 'Bir mentee'} ile ${mentor ? fullName(mentor) : 'bir mentor'} eşleşti`,
        to: mentee ? `/profile/${mentee.id}` : null,
      }
    }),
    ...completedPast.map((session) => {
      const mentee = profileById.get(session.mentee_id)
      const mentor = profileById.get(session.mentor_id)
      return {
        id: `session-${session.id}`,
        type: 'session',
        date: session.scheduled_at,
        text: `${mentor ? fullName(mentor) : 'Mentor'} ve ${mentee ? fullName(mentee) : 'mentee'} görüşmeyi tamamladı · ${session.topic}`,
        to: mentee ? `/profile/${mentee.id}` : null,
      }
    }),
  ]
    .filter((activity) => new Date(activity.date) <= now)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, ACTIVITY_LIMIT)

  return {
    kpis: {
      activeMentors: mentors.filter((mentor) => activeMentorIds.has(mentor.id)).length,
      totalMentors: mentors.length,
      activeMentees: matchedMentees.length,
      totalMentees: mentees.length,
      unmatchedMentees: mentees.length - matchedMentees.length,
      sessionsThisMonth: sessionsThisMonth.length,
      goalCompletion: averageGoalCompletion(milestones),
    },
    monthLabel: monthName.format(now),
    inactiveMentees,
    fullMentors,
    activities,
    now: now.getTime(),
  }
}

function timeAgo(date, now) {
  const days = Math.round((new Date(date).getTime() - now) / DAY_MS)
  if (days === 0) return 'bugün'
  if (Math.abs(days) < 30) return relativeTime.format(days, 'day')
  return relativeTime.format(Math.round(days / 30), 'month')
}

/* ---------- Parçalar ---------- */

const ACTIVITY_ICONS = { register: 'waving-hand', match: 'handshake', session: 'check-mark' }

function ActivityFeed({ activities, now }) {
  if (activities.length === 0) {
    return (
      <EmptyState
        icon={<Icon3D name="sparkles" size={64} alt="" />}
        title="Henüz aktivite yok"
        description="Yeni kayıtlar, eşleşmeler ve görüşmeler burada görünecek."
      />
    )
  }

  return (
    <ul className="divide-y divide-line">
      {activities.map((activity) => {
        const body = (
          <>
            <Icon3D name={ACTIVITY_ICONS[activity.type]} size={32} alt="" />
            <span className="min-w-0 flex-1">{activity.text}</span>
            <time dateTime={activity.date} className="shrink-0 text-small text-muted">
              {timeAgo(activity.date, now)}
            </time>
          </>
        )
        return (
          <li key={activity.id}>
            {activity.to ? (
              <Link
                to={activity.to}
                className="-mx-2 flex items-center gap-3 rounded-input px-2 py-3 hover:bg-page focus-ring"
              >
                {body}
              </Link>
            ) : (
              <div className="flex items-center gap-3 py-3">{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function AttentionItem({ profile, detail }) {
  return (
    <li>
      <Link
        to={`/profile/${profile.id}`}
        className="-mx-2 flex items-center gap-3 rounded-input px-2 py-2 hover:bg-page focus-ring"
      >
        <Avatar name={fullName(profile)} src={profile.avatar_url} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{fullName(profile)}</span>
          <span className="block text-small text-muted">{detail}</span>
        </span>
        <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-muted" />
      </Link>
    </li>
  )
}

function AttentionBox({ inactiveMentees, fullMentors }) {
  if (inactiveMentees.length === 0 && fullMentors.length === 0) {
    return (
      <EmptyState
        icon={<Icon3D name="check-mark" size={64} alt="" />}
        title="Her şey yolunda"
        description="Takip gerektiren mentee ya da mentor yok."
      />
    )
  }

  return (
    <div className="space-y-5">
      {inactiveMentees.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-small text-muted">
            {INACTIVE_DAYS} gündür görüşme yapmayan mentee&apos;ler ({inactiveMentees.length})
          </h3>
          <ul>
            {inactiveMentees.map(({ profile, days }) => (
              <AttentionItem
                key={profile.id}
                profile={profile}
                detail={days === null ? 'Henüz hiç görüşme yapmadı' : `${days} gündür görüşme yok`}
              />
            ))}
          </ul>
        </section>
      )}

      {fullMentors.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-small text-muted">
            Kontenjanı dolan mentorlar ({fullMentors.length})
          </h3>
          <ul>
            {fullMentors.map(({ profile, capacity, menteeCount }) => (
              <AttentionItem
                key={profile.id}
                profile={profile}
                detail={`Kontenjan: ${menteeCount} / ${capacity}`}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Card key={index} padding="sm" className="space-y-3">
            <Skeleton className="size-10 rounded-input" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-4 w-24" />
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="space-y-4 lg:col-span-3">
          <Skeleton className="h-5 w-40" />
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-8 w-full" />
          ))}
        </Card>
        <Card className="space-y-4 lg:col-span-2">
          <Skeleton className="h-5 w-40" />
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </Card>
      </div>
    </div>
  )
}

/* ---------- Sayfa ---------- */

export default function AdminDashboard() {
  const { academyId, academy } = useAuth()
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    loadDashboardData(academyId)
      .then((data) => {
        if (!ignore) setDashboard(buildDashboard(data, new Date()))
      })
      .catch(() => {
        if (!ignore) toast.error('Akademi özeti yüklenemedi. Lütfen sayfayı yenile.')
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [academyId])

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-h1">Akademi Özeti</h1>
        {academy?.name && <p className="text-muted">{academy.name}</p>}
      </header>

      {loading ? (
        <DashboardSkeleton />
      ) : !dashboard ? (
        <Card>
          <EmptyState
            icon={<Icon3D name="bar-chart" size={64} alt="" />}
            title="Veriler yüklenemedi"
            description="Sayfayı yenileyip tekrar deneyebilirsin."
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            <KpiCard
              icon="mentor"
              label="Aktif mentor"
              value={dashboard.kpis.activeMentors}
              hint={`Toplam ${dashboard.kpis.totalMentors} mentor`}
              to="/admin/users"
            />
            <KpiCard
              icon="mentee"
              label="Aktif mentee"
              value={dashboard.kpis.activeMentees}
              hint={`Toplam ${dashboard.kpis.totalMentees} mentee`}
              to="/admin/users"
            />
            <KpiCard
              icon="hourglass"
              label="Eşleşmemiş mentee"
              value={dashboard.kpis.unmatchedMentees}
              hint="Mentor bekliyor"
              to="/admin/matches"
            />
            <KpiCard
              icon="calendar"
              label="Bu ayki görüşme"
              value={dashboard.kpis.sessionsThisMonth}
              hint={`${dashboard.monthLabel} · iptaller hariç`}
            />
            <KpiCard
              icon="chart-increasing"
              label="Ort. hedef tamamlama"
              value={
                dashboard.kpis.goalCompletion === null ? null : `%${dashboard.kpis.goalCompletion}`
              }
              hint={
                dashboard.kpis.goalCompletion === null
                  ? 'Adım durumları FE-26 ile gelecek'
                  : 'Hedef başına tamamlanan adımlar'
              }
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="space-y-2 lg:col-span-3">
              <h2 className="text-h3">Son aktiviteler</h2>
              <ActivityFeed activities={dashboard.activities} now={dashboard.now} />
            </Card>

            <Card className="space-y-4 lg:col-span-2">
              <div className="flex items-center gap-2">
                <Icon3D name="alarm-clock" size={28} alt="" />
                <h2 className="text-h3">Dikkat gerektirenler</h2>
              </div>
              <AttentionBox
                inactiveMentees={dashboard.inactiveMentees}
                fullMentors={dashboard.fullMentors}
              />
            </Card>
          </div>

          <Link
            to="/admin/reports"
            className="flex items-center gap-4 rounded-card bg-ink p-5 text-page transition-opacity duration-150 ease-out hover:opacity-90 focus-ring"
          >
            <Icon3D name="bar-chart" size={48} alt="" />
            <span className="flex-1">
              <span className="block text-h3">Raporlara git</span>
              <span className="block text-small opacity-80">
                Görüşme, katılım ve hedef raporlarını detaylı incele
              </span>
            </span>
            <ArrowRight size={22} aria-hidden="true" />
          </Link>
        </>
      )}
    </section>
  )
}
