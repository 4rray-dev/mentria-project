import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, ConfirmDialog, Skeleton, StatusTag, Table } from '../../components/ui'
import KpiCard from '../../features/admin/KpiCard.jsx'
import { LogoMark } from '../../features/academies/AcademyFields.jsx'
import { ACADEMY_STATUS, normalizeAcademy } from '../../features/academies/academyBranding.js'
import { toast } from '../../hooks/useToast.js'
import { updateAcademy } from '../../services/academies.js'
import { findAcrossAcademies } from '../../services/db.js'
import { ROLES } from '../../utils/roles.js'

const collator = new Intl.Collator('tr')
const dateLabel = new Intl.DateTimeFormat('tr', { day: 'numeric', month: 'short', year: 'numeric' })
const fullName = (profile) => `${profile.first_name} ${profile.last_name}`

/* ---------- Veri ---------- */

// Platform geneli: tüm akademiler ve özet için gereken tablolar (süper admin yetkisiyle)
async function loadPlatform() {
  const [academies, profiles, requests, sessions, invitations] = await Promise.all([
    findAcrossAcademies('academies'),
    findAcrossAcademies('profiles'),
    findAcrossAcademies('mentorship_requests', { status: 'accepted' }),
    findAcrossAcademies('sessions'),
    findAcrossAcademies('invitations', { role: ROLES.ACADEMY_ADMIN }),
  ])
  return buildPlatform({ academies, profiles, requests, sessions, invitations }, new Date())
}

function buildPlatform({ academies, profiles, requests, sessions, invitations }, now) {
  // Süper admin platform hesabıdır, akademi kullanıcısı sayılmaz
  const users = profiles.filter((profile) => profile.role !== ROLES.SUPER_ADMIN)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)

  const rows = academies
    .map(normalizeAcademy)
    .map((academy) => {
      const members = users.filter((profile) => profile.academy_id === academy.id)
      return {
        id: academy.id,
        name: academy.name,
        logoUrl: academy.logo_url,
        color: academy.primary_color,
        status: academy.status,
        createdAt: academy.created_at,
        userCount: members.length,
        admins: members.filter((profile) => profile.role === ROLES.ACADEMY_ADMIN).map(fullName),
        pendingAdmin:
          invitations.find((invitation) => invitation.academy_id === academy.id)?.email ?? null,
      }
    })
    .sort((a, b) => collator.compare(a.name, b.name))

  return {
    rows,
    summary: {
      academyCount: rows.length,
      activeAcademyCount: rows.filter((row) => row.status === ACADEMY_STATUS.ACTIVE).length,
      userCount: users.length,
      mentorCount: users.filter((profile) => profile.role === ROLES.MENTOR).length,
      menteeCount: users.filter((profile) => profile.role === ROLES.MENTEE).length,
      activeMatchCount: requests.length,
      monthSessionCount: sessions.filter((session) => {
        const date = new Date(session.scheduled_at)
        return session.status !== 'cancelled' && date >= monthStart && date < nextMonthStart
      }).length,
    },
  }
}

/* ---------- Parçalar ---------- */

function SummaryGrid({ summary }) {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <KpiCard
        icon="building"
        label="Akademi"
        value={summary.academyCount}
        hint={`${summary.activeAcademyCount} aktif`}
      />
      <KpiCard
        icon="graduation-cap"
        label="Toplam kullanıcı"
        value={summary.userCount}
        hint={`${summary.mentorCount} mentor · ${summary.menteeCount} mentee`}
      />
      <KpiCard icon="handshake" label="Aktif eşleşme" value={summary.activeMatchCount} />
      <KpiCard
        icon="calendar"
        label="Bu ay görüşme"
        value={summary.monthSessionCount}
        hint="İptaller hariç"
      />
    </div>
  )
}

function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} padding="sm" className="space-y-3">
            <Skeleton className="size-10 rounded-input" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-4 w-24" />
          </Card>
        ))}
      </div>
      <Card className="space-y-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </Card>
    </div>
  )
}

const actionLinkClass = 'link text-small whitespace-nowrap'

function buildColumns(onToggleStatus) {
  return [
    {
      key: 'name',
      header: 'Akademi',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <LogoMark name={row.name} logoUrl={row.logoUrl} color={row.color} size="sm" />
          <span className="font-bold">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'admins',
      header: 'Yönetici',
      render: (row) =>
        row.admins.length > 0 ? (
          row.admins.join(', ')
        ) : row.pendingAdmin ? (
          <span className="block text-small">
            <span className="block text-muted">Davet bekleniyor</span>
            {row.pendingAdmin}
          </span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    { key: 'userCount', header: 'Kullanıcı', sortable: true, align: 'right' },
    {
      key: 'status',
      header: 'Durum',
      sortable: true,
      render: (row) =>
        row.status === ACADEMY_STATUS.ACTIVE ? (
          <StatusTag label="Aktif" tone="success" />
        ) : (
          <StatusTag label="Pasif" tone="neutral" />
        ),
    },
    {
      key: 'createdAt',
      header: 'Oluşturma',
      sortable: true,
      render: (row) => (
        <time dateTime={row.createdAt}>{dateLabel.format(new Date(row.createdAt))}</time>
      ),
    },
    {
      key: 'actions',
      header: 'İşlem',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Link to={`/superadmin/academies/${row.id}`} className={actionLinkClass}>
            Düzenle<span className="sr-only">: {row.name}</span>
          </Link>
          <Link to={`/admin/reports?academy=${row.id}`} className={actionLinkClass}>
            Rapor<span className="sr-only">: {row.name}</span>
          </Link>
          <Button
            size="sm"
            variant={row.status === ACADEMY_STATUS.ACTIVE ? 'ghost' : 'secondary'}
            onClick={() => onToggleStatus(row)}
          >
            {row.status === ACADEMY_STATUS.ACTIVE ? 'Pasif yap' : 'Aktif yap'}
            <span className="sr-only">: {row.name}</span>
          </Button>
        </div>
      ),
    },
  ]
}

/* ---------- Sayfa ---------- */

/** Akademiler + platform özeti (/superadmin) */
export default function Academies() {
  const [platform, setPlatform] = useState(null)
  const [confirm, setConfirm] = useState(null) // durumu değişecek satır
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let ignore = false
    loadPlatform()
      .then((result) => {
        if (!ignore) setPlatform(result)
      })
      .catch(() => {
        if (!ignore) toast.error('Akademiler yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [])

  const deactivating = confirm?.status === ACADEMY_STATUS.ACTIVE

  const handleConfirm = async () => {
    const next = deactivating ? ACADEMY_STATUS.INACTIVE : ACADEMY_STATUS.ACTIVE
    setSaving(true)
    try {
      await updateAcademy(confirm.id, { status: next })
      setPlatform(await loadPlatform())
      toast.success(
        deactivating ? `${confirm.name} pasif yapıldı.` : `${confirm.name} yeniden aktif.`,
      )
      setConfirm(null)
    } catch {
      toast.error('Durum değiştirilemedi. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-h1">Akademiler</h1>
          <p className="text-muted">Platform geneli özet ve akademi yönetimi</p>
        </div>
        <Link
          to="/superadmin/academies/new"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 font-bold text-on-brand transition hover:brightness-95 focus-ring"
        >
          <Plus size={18} aria-hidden="true" />
          Yeni akademi
        </Link>
      </header>

      {!platform ? (
        <PageSkeleton />
      ) : (
        <>
          <SummaryGrid summary={platform.summary} />
          <Table columns={buildColumns(setConfirm)} rows={platform.rows} caption="Akademiler" />
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirm)}
        title={
          deactivating
            ? `${confirm?.name} pasif yapılsın mı?`
            : `${confirm?.name} aktif yapılsın mı?`
        }
        description={
          deactivating
            ? `Akademideki ${confirm?.userCount} kullanıcı giriş yapamaz; açık oturumları sayfa yenilenince kapanır. Veriler silinmez; istediğin zaman yeniden aktif yapabilirsin.`
            : 'Akademinin kullanıcıları yeniden giriş yapabilir.'
        }
        confirmLabel={deactivating ? 'Pasif yap' : 'Aktif yap'}
        tone={deactivating ? 'danger' : 'primary'}
        loading={saving}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </section>
  )
}
