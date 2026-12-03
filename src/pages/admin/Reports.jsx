import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card, EmptyState, Icon3D, Skeleton } from '../../components/ui'
import KpiCard from '../../features/admin/KpiCard.jsx'
import AtRiskTable from '../../features/reports/AtRiskTable.jsx'
import MentorPerformanceTable from '../../features/reports/MentorPerformanceTable.jsx'
import ReportFilters from '../../features/reports/ReportFilters.jsx'
import GoalCompletionChart from '../../features/reports/charts/GoalCompletionChart.jsx'
import MentorLoadChart from '../../features/reports/charts/MentorLoadChart.jsx'
import SessionStatusChart from '../../features/reports/charts/SessionStatusChart.jsx'
import WeeklySessionsChart from '../../features/reports/charts/WeeklySessionsChart.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { findAcrossAcademies } from '../../services/db.js'
import { getGoals } from '../../services/goals.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getMilestones } from '../../services/milestones.js'
import { getProfiles } from '../../services/profiles.js'
import { getSessionNotes } from '../../services/sessionNotes.js'
import { getSessions } from '../../services/sessions.js'
import {
  computeAtRiskMentees,
  computeGoalCompletionByExpertise,
  computeMentorLoad,
  computeMentorPerformance,
  computeReportKpis,
  computeStatusDistribution,
  computeWeeklyTrend,
  expertiseOptions,
  formatRange,
  parseReportFilters,
  toSearchParams,
} from '../../utils/reportCalculations.js'
import { ROLES } from '../../utils/roles.js'

const collator = new Intl.Collator('tr')
const EMPTY_RANGE = { start: new Date(0), end: new Date(0) }
const fullName = (profile) => `${profile.first_name} ${profile.last_name}`

/* ---------- Veri ---------- */

async function loadReportData(academyId) {
  const [profiles, mentorDetails, sessions, sessionNotes, goals, milestones, requests] =
    await Promise.all([
      getProfiles(academyId),
      getMentorDetails(academyId),
      getSessions(academyId),
      getSessionNotes(academyId),
      getGoals(academyId),
      getMilestones(academyId),
      getRequests(academyId),
    ])
  return { profiles, mentorDetails, sessions, sessionNotes, goals, milestones, requests }
}

// Süper admin tüm akademilerin raporunu görebilir (sayfa haritası · Karar 3)
async function loadAcademies() {
  const academies = await findAcrossAcademies('academies')
  return academies
    .map((academy) => ({ id: academy.id, name: academy.name }))
    .sort((a, b) => collator.compare(a.name, b.name))
}

/* ---------- Parçalar ---------- */

function ReportsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4" aria-busy="true">
      {Array.from({ length: 7 }, (_, index) => (
        <Card key={index} padding="sm" className="space-y-3">
          <Skeleton className="size-10 rounded-input" />
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-4 w-24" />
        </Card>
      ))}
    </div>
  )
}

function ChartsSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2" aria-busy="true">
      {Array.from({ length: 4 }, (_, index) => (
        <Card key={index} className="space-y-4">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-56 w-full" />
        </Card>
      ))}
    </div>
  )
}

// Grafik ve tablo verileri: KPI'larla aynı filtre ve aralıktan hesaplanır
function buildReportDetails(data, filters, now) {
  return {
    weekly: computeWeeklyTrend(data, filters, now),
    statuses: computeStatusDistribution(data, filters, now),
    mentorLoad: computeMentorLoad(data, filters, now),
    goalsByExpertise: computeGoalCompletionByExpertise(data, filters, now),
    mentorPerformance: computeMentorPerformance(data, filters, now),
    atRisk: computeAtRiskMentees(data, filters, now),
  }
}

function KpiGrid({ kpis }) {
  const formatRating = (value) => value.toLocaleString('tr', { minimumFractionDigits: 1 })

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <KpiCard
        icon="calendar"
        label="Toplam görüşme"
        value={kpis.total}
        hint={kpis.scheduled > 0 ? `${kpis.scheduled} tanesi planlı` : 'Seçilen aralıkta'}
      />
      <KpiCard icon="check-mark" label="Tamamlanan" value={kpis.completed} />
      <KpiCard icon="alarm-clock" label="İptal" value={kpis.cancelled} />
      <KpiCard
        icon="mentee"
        label="Katılmadı (no-show)"
        value={kpis.noShow}
        hint={kpis.noShow === null ? 'Henüz katılım kaydı yok' : undefined}
      />
      <KpiCard
        icon="handshake"
        label="Katılım oranı"
        value={kpis.attendanceRate === null ? null : `%${kpis.attendanceRate}`}
        hint={
          kpis.attendanceRate === null
            ? 'Henüz zamanı gelmiş görüşme yok'
            : 'Gerçekleşen / zamanı gelmiş görüşme'
        }
      />
      <KpiCard
        icon="bullseye"
        label="Hedef tamamlama"
        value={kpis.goalCompletion === null ? null : `%${kpis.goalCompletion}`}
        hint={
          kpis.goalCount === 0
            ? 'Aralıkta oluşturulan hedef yok'
            : `${kpis.goalCount} hedefin ortalaması`
        }
      />
      <KpiCard
        icon="star"
        label="Ort. değerlendirme"
        value={kpis.ratingAverage === null ? null : `${formatRating(kpis.ratingAverage)} / 5`}
        hint={
          kpis.ratingAverage === null
            ? 'Henüz puanlanmış görüşme yok'
            : `${kpis.ratingCount} görüşme puanı`
        }
      />
    </div>
  )
}

/* ---------- Sayfa ---------- */

export default function Reports() {
  const { academyId, role } = useAuth()
  const isSuperAdmin = role === ROLES.SUPER_ADMIN
  const [searchParams, setSearchParams] = useSearchParams()
  const [academies, setAcademies] = useState(null)
  const [report, setReport] = useState(null) // { academyId, data, now }
  const [failed, setFailed] = useState(false)

  // Filtreler URL'de: sayfa yenilenince ve paylaşılan linkte korunur
  const urlFilters = useMemo(() => parseReportFilters(searchParams), [searchParams])

  // Süper admin: URL'deki akademi geçerliyse o, değilse listedeki ilk akademi
  // Akademi yöneticisi: her zaman kendi akademisi (URL'deki değer yok sayılır)
  const targetAcademyId = isSuperAdmin
    ? (academies?.find((academy) => academy.id === urlFilters.academy)?.id ?? academies?.[0]?.id)
    : academyId

  useEffect(() => {
    if (!isSuperAdmin) return undefined
    let ignore = false
    loadAcademies()
      .then((list) => {
        if (!ignore) setAcademies(list)
      })
      .catch(() => {
        if (!ignore) setFailed(true)
      })
    return () => {
      ignore = true
    }
  }, [isSuperAdmin])

  useEffect(() => {
    if (!targetAcademyId) return undefined
    let ignore = false
    loadReportData(targetAcademyId)
      .then((data) => {
        if (!ignore) setReport({ academyId: targetAcademyId, data, now: new Date() })
      })
      .catch(() => {
        if (!ignore) {
          setFailed(true)
          toast.error('Rapor verileri yüklenemedi. Lütfen sayfayı yenile.')
        }
      })
    return () => {
      ignore = true
    }
  }, [targetAcademyId])

  const ready = report?.academyId === targetAcademyId ? report : null

  const mentors = useMemo(
    () =>
      (ready?.data.profiles ?? [])
        .filter((profile) => profile.role === ROLES.MENTOR)
        .map((profile) => ({ id: profile.id, name: fullName(profile) }))
        .sort((a, b) => collator.compare(a.name, b.name)),
    [ready],
  )
  const expertiseList = useMemo(() => expertiseOptions(ready?.data.mentorDetails ?? []), [ready])

  // URL'de bu akademide olmayan mentor / uzmanlık varsa yok sayılır
  const filters = {
    ...urlFilters,
    academy: isSuperAdmin ? (targetAcademyId ?? '') : '',
    mentor: mentors.some((mentor) => mentor.id === urlFilters.mentor) ? urlFilters.mentor : '',
    expertise: expertiseList.includes(urlFilters.expertise) ? urlFilters.expertise : '',
  }

  // Filtre her değiştiğinde tüm değerler yeniden hesaplanır (hesap hafif, bellekleme gerekmiyor)
  const kpis = ready ? computeReportKpis(ready.data, filters, ready.now) : null
  const details = ready ? buildReportDetails(ready.data, filters, ready.now) : null

  const setFilters = (next) => {
    const params = toSearchParams({ ...next, academy: isSuperAdmin ? next.academy : '' })
    setSearchParams(params, { replace: true })
  }

  const selectedMentor = mentors.find((mentor) => mentor.id === filters.mentor)
  const summary = [kpis && formatRange(kpis.range), selectedMentor?.name, filters.expertise].filter(
    Boolean,
  )

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-h1">Raporlar</h1>
        <p className="text-muted">Görüşme, katılım ve hedef özetleri</p>
      </header>

      {failed && !ready ? (
        <Card>
          <EmptyState
            icon={<Icon3D name="bar-chart" size={64} alt="" />}
            title="Rapor yüklenemedi"
            description="Sayfayı yenileyip tekrar deneyebilirsin."
          />
        </Card>
      ) : (
        <>
          <ReportFilters
            filters={filters}
            range={kpis?.range ?? EMPTY_RANGE}
            onChange={setFilters}
            mentors={mentors}
            expertiseOptions={expertiseList}
            academies={isSuperAdmin ? (academies ?? []) : undefined}
          />

          <div className="space-y-3">
            <h2 className="text-h3">Özet</h2>
            <p className="text-small text-muted" aria-live="polite">
              {summary.join(' · ')}
            </p>
            {kpis ? <KpiGrid kpis={kpis} /> : <ReportsSkeleton />}
          </div>

          <div className="space-y-3">
            <h2 className="text-h3">Grafikler</h2>
            {details ? (
              <div className="grid gap-4 lg:grid-cols-2">
                <WeeklySessionsChart weeks={details.weekly} />
                <SessionStatusChart items={details.statuses} />
                <MentorLoadChart mentors={details.mentorLoad} />
                <GoalCompletionChart groups={details.goalsByExpertise} />
              </div>
            ) : (
              <ChartsSkeleton />
            )}
          </div>

          {details && (
            <>
              <MentorPerformanceTable rows={details.mentorPerformance} />
              <AtRiskTable rows={details.atRisk} />
            </>
          )}
        </>
      )}
    </section>
  )
}
