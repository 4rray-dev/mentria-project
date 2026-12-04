import { FileSpreadsheet, FileText } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import logo from '../../assets/logo.svg'
import { Button, Card, EmptyState, Icon3D, Skeleton } from '../../components/ui'
import KpiCard from '../../features/admin/KpiCard.jsx'
import AtRiskTable from '../../features/reports/AtRiskTable.jsx'
import MentorPerformanceTable from '../../features/reports/MentorPerformanceTable.jsx'
import ReportFilters from '../../features/reports/ReportFilters.jsx'
import GoalCompletionChart from '../../features/reports/charts/GoalCompletionChart.jsx'
import MentorLoadChart from '../../features/reports/charts/MentorLoadChart.jsx'
import SessionStatusChart from '../../features/reports/charts/SessionStatusChart.jsx'
import WeeklySessionsChart from '../../features/reports/charts/WeeklySessionsChart.jsx'
import { exportExcel } from '../../features/reports/exportExcel.js'
import { exportPdf } from '../../features/reports/exportPdf.js'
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
  describeReportFilters,
  expertiseOptions,
  formatRange,
  parseReportFilters,
  reportFileName,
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
    .map((academy) => ({ id: academy.id, name: academy.name, logoUrl: academy.logo_url ?? null }))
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

// Yalnızca baskıda (PDF) görünen başlık: akademi logosu, adı ve filtre bilgisi
function PrintHeader({ logoUrl, filterInfo }) {
  return (
    <div className="hidden space-y-4 border-b border-line pb-4 print:block">
      <div className="flex items-center gap-4">
        <img src={logoUrl} alt="" width="48" height="48" className="size-12 rounded-input" />
        <div>
          <p className="text-h2">{filterInfo[0].value}</p>
          <p className="text-muted">Mentorluk raporu</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-small">
        {filterInfo.slice(1).map(({ label, value }) => (
          <div key={label} className="flex gap-2">
            <dt className="text-muted">{label}:</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function KpiGrid({ kpis }) {
  const formatRating = (value) => value.toLocaleString('tr', { minimumFractionDigits: 1 })

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4" data-print-columns="4">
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
  const { academyId, academy, role } = useAuth()
  const isSuperAdmin = role === ROLES.SUPER_ADMIN
  // Dışa aktarma yalnızca yöneticilerde (sayfa zaten yöneticilere açık; buton için ayrıca kontrol edilir)
  const canExport = role === ROLES.ACADEMY_ADMIN || isSuperAdmin
  const printRootRef = useRef(null)
  const [exporting, setExporting] = useState(null) // 'excel' | 'pdf' | null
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

  // Dışa aktarılan dosyalar: ekrandaki filtre ve hesapların aynısı
  const targetAcademy = isSuperAdmin
    ? academies?.find((item) => item.id === targetAcademyId)
    : { name: academy?.name, logoUrl: academy?.logo_url ?? null }
  const academyName = targetAcademy?.name ?? 'Akademi'
  // Akademi logosu alanı FE-32 ile gelecek; o zamana kadar MENTRIA logosu
  const academyLogo = targetAcademy?.logoUrl || logo
  const filterInfo = ready
    ? describeReportFilters({
        academyName,
        range: kpis.range,
        mentorName: selectedMentor?.name,
        expertise: filters.expertise,
        generatedAt: ready.now,
      })
    : null
  const fileName = ready ? reportFileName(academyName, ready.now) : ''

  const handleExcel = async () => {
    setExporting('excel')
    try {
      await exportExcel({
        fileName,
        filterInfo,
        kpis,
        mentorPerformance: details.mentorPerformance,
        atRisk: details.atRisk,
      })
      toast.success('Excel dosyası indirildi.')
    } catch {
      toast.error('Excel dosyası oluşturulamadı. Lütfen tekrar dene.')
    } finally {
      setExporting(null)
    }
  }

  const handlePdf = async () => {
    setExporting('pdf')
    try {
      await exportPdf({ root: printRootRef.current, fileName })
    } catch {
      toast.error('PDF hazırlanamadı. Lütfen tekrar dene.')
    } finally {
      setExporting(null)
    }
  }

  return (
    <section ref={printRootRef} data-print-root className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div className="space-y-1">
          <h1 className="text-h1">Raporlar</h1>
          <p className="text-muted">Görüşme, katılım ve hedef özetleri</p>
        </div>
        {canExport && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExcel}
              loading={exporting === 'excel'}
              disabled={!ready || exporting !== null}
            >
              {exporting !== 'excel' && <FileSpreadsheet size={18} aria-hidden="true" />}
              Excel indir
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePdf}
              loading={exporting === 'pdf'}
              disabled={!ready || exporting !== null}
            >
              {exporting !== 'pdf' && <FileText size={18} aria-hidden="true" />}
              PDF indir
            </Button>
          </div>
        )}
      </header>

      {filterInfo && <PrintHeader logoUrl={academyLogo} filterInfo={filterInfo} />}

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
          <div className="print:hidden">
            <ReportFilters
              filters={filters}
              range={kpis?.range ?? EMPTY_RANGE}
              onChange={setFilters}
              mentors={mentors}
              expertiseOptions={expertiseList}
              academies={isSuperAdmin ? (academies ?? []) : undefined}
            />
          </div>

          <div className="space-y-3">
            <h2 className="text-h3">Özet</h2>
            <p className="text-small text-muted print:hidden" aria-live="polite">
              {summary.join(' · ')}
            </p>
            {kpis ? <KpiGrid kpis={kpis} /> : <ReportsSkeleton />}
          </div>

          <div className="space-y-3">
            <h2 className="text-h3">Grafikler</h2>
            {details ? (
              <div className="grid gap-4 lg:grid-cols-2" data-print-columns="2">
                <WeeklySessionsChart weeks={details.weekly} />
                <SessionStatusChart items={details.statuses} />
                <MentorLoadChart mentors={details.mentorLoad} />
                <GoalCompletionChart groups={details.goalsByExpertise} />
              </div>
            ) : (
              <ChartsSkeleton />
            )}
          </div>

          {/* Tablolar baskıya girmez (risk tablosu sayfalı); tam listeler Excel dosyasında */}
          {details && (
            <div className="space-y-6 print:hidden">
              <MentorPerformanceTable rows={details.mentorPerformance} />
              <AtRiskTable rows={details.atRisk} />
            </div>
          )}
        </>
      )}
    </section>
  )
}
