import { Copy, Mail, Users as UsersIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Icon3D,
  Pagination,
  SearchInput,
  Select,
  Skeleton,
  StatusTag,
  Table,
  Tabs,
} from '../../components/ui'
import BulkInvite from '../../features/admin/BulkInvite.jsx'
import InviteModal from '../../features/admin/InviteModal.jsx'
import { buildInviteLink, copyText, normalizeEmail } from '../../features/admin/invites.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDataTable } from '../../hooks/useDataTable.js'
import { toast } from '../../hooks/useToast.js'
import { deleteInvitation, getInvitations } from '../../services/invitations.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getProfiles, updateProfile } from '../../services/profiles.js'
import { ROLES, ROLE_LABELS } from '../../utils/roles.js'

const PAGE_SIZE = 10
const MANAGED_ROLES = [ROLES.MENTOR, ROLES.MENTEE]
// Durum: profiles.status — alan yoksa kullanıcı aktif sayılır
const STATUS = { ACTIVE: 'active', INACTIVE: 'inactive' }
// Filtre seçeneği: hesabını dondurma talebinde bulunan aktif kullanıcılar (Ayarlar · FE-29)
const FREEZE_FILTER = 'freeze'
const EMPTY_FILTERS = { query: '', role: '', status: '' }

const ROLE_FILTER_OPTIONS = [
  { value: '', label: 'Tüm roller' },
  ...MANAGED_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] })),
]
const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'Tüm durumlar' },
  { value: STATUS.ACTIVE, label: 'Aktif' },
  { value: STATUS.INACTIVE, label: 'Pasif' },
  { value: FREEZE_FILTER, label: 'Dondurma talebi' },
]
const STATUS_FILTER_VALUES = STATUS_FILTER_OPTIONS.map((option) => option.value)

const dateFormat = new Intl.DateTimeFormat('tr', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const formatDate = (iso) => dateFormat.format(new Date(iso))
const normalize = (text) => text.trim().toLocaleLowerCase('tr')

/* ---------- Veri ---------- */

async function loadUsersData(academyId) {
  const [profiles, acceptedRequests, invitations] = await Promise.all([
    getProfiles(academyId),
    getRequests(academyId, { status: 'accepted' }),
    getInvitations(academyId),
  ])

  const users = profiles
    .filter((profile) => MANAGED_ROLES.includes(profile.role))
    .map((profile) => ({
      id: profile.id,
      name: `${profile.first_name} ${profile.last_name}`,
      email: profile.email,
      avatarUrl: profile.avatar_url,
      role: profile.role,
      status: profile.status === STATUS.INACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE,
      createdAt: profile.created_at,
      // Hesap dondurma talebi: kullanıcı Ayarlar'dan gönderir, pasifleştirilince kapanır
      freezeRequestedAt: profile.freeze_requested_at ?? null,
      freezeReason: profile.freeze_reason ?? '',
      // Eşleşme = kabul edilmiş talep (mentor için mentee sayısı, mentee için mentor sayısı)
      matchCount: acceptedRequests.filter(
        (request) => request.mentor_id === profile.id || request.mentee_id === profile.id,
      ).length,
    }))

  // E-postası zaten kayıtlı olan davetler kullanılmış sayılır, bekleyenlerde gösterilmez
  const registeredEmails = new Set(profiles.map((profile) => normalizeEmail(profile.email)))
  const pendingInvites = invitations
    .filter((invitation) => !registeredEmails.has(normalizeEmail(invitation.email)))
    .map((invitation) => ({
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      code: invitation.code,
      createdAt: invitation.created_at,
    }))

  return { users, pendingInvites }
}

const hasFreezeRequest = (user) => user.status === STATUS.ACTIVE && Boolean(user.freezeRequestedAt)

function filterUsers(users, { query, role, status }) {
  const search = normalize(query)
  return users.filter(
    (user) =>
      (!search ||
        normalize(user.name).includes(search) ||
        normalize(user.email).includes(search)) &&
      (!role || user.role === role) &&
      (!status || (status === FREEZE_FILTER ? hasFreezeRequest(user) : user.status === status)),
  )
}

/* ---------- Parçalar ---------- */

function UsersSkeleton() {
  return (
    <Card className="space-y-3" aria-busy="true">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </Card>
  )
}

function UsersTab({ users, onToggleStatus, initialStatus = '' }) {
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, status: initialStatus })
  const freezeCount = users.filter(hasFreezeRequest).length
  const filtered = useMemo(() => filterUsers(users, filters), [users, filters])
  const hasFilters = Boolean(filters.query || filters.role || filters.status)

  const columns = [
    {
      key: 'name',
      header: 'Ad Soyad',
      sortable: true,
      render: (user) => (
        <Link
          to={`/profile/${user.id}`}
          className="flex items-center gap-3 rounded-input font-bold hover:underline focus-ring"
        >
          <Avatar name={user.name} src={user.avatarUrl} size="sm" />
          {user.name}
        </Link>
      ),
    },
    { key: 'email', header: 'E-posta', sortable: true },
    {
      key: 'role',
      header: 'Rol',
      sortable: true,
      render: (user) => ROLE_LABELS[user.role],
    },
    {
      key: 'status',
      header: 'Durum',
      sortable: true,
      render: (user) =>
        user.status === STATUS.ACTIVE ? (
          <span className="flex flex-wrap gap-1">
            <StatusTag label="Aktif" tone="success" />
            {hasFreezeRequest(user) && <StatusTag label="Dondurma talebi" tone="warning" />}
          </span>
        ) : (
          <StatusTag label="Pasif" tone="neutral" />
        ),
    },
    {
      key: 'createdAt',
      header: 'Kayıt tarihi',
      sortable: true,
      render: (user) => formatDate(user.createdAt),
    },
    { key: 'matchCount', header: 'Eşleşme', sortable: true, align: 'right' },
    {
      key: 'actions',
      header: <span className="sr-only">İşlem</span>,
      align: 'right',
      render: (user) => (
        <Button
          variant={user.status === STATUS.ACTIVE ? 'ghost' : 'secondary'}
          size="sm"
          onClick={() => onToggleStatus(user)}
        >
          {user.status === STATUS.ACTIVE ? 'Pasifleştir' : 'Aktifleştir'}
        </Button>
      ),
    },
  ]

  const table = useDataTable({
    rows: filtered,
    columns,
    pageSize: PAGE_SIZE,
    initialSort: { key: 'name', direction: 'asc' },
  })

  // Filtre değişince ilk sayfaya dön
  const changeFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }))
    table.setPage(1)
  }

  return (
    <div className="space-y-4">
      {freezeCount > 0 && filters.status !== FREEZE_FILTER && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-input bg-warning/15 px-4 py-3 text-small"
        >
          <span>
            {freezeCount === 1
              ? '1 kullanıcı hesabını dondurmak istiyor.'
              : `${freezeCount} kullanıcı hesabını dondurmak istiyor.`}
          </span>
          <Button size="sm" variant="ghost" onClick={() => changeFilter('status', FREEZE_FILTER)}>
            Talepleri göster
          </Button>
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <SearchInput
          value={filters.query}
          onValueChange={(text) => changeFilter('query', text)}
          placeholder="Ad veya e-posta ara"
          label="Kullanıcı ara"
        />
        <Select
          aria-label="Rol filtresi"
          options={ROLE_FILTER_OPTIONS}
          value={filters.role}
          onChange={(event) => changeFilter('role', event.target.value)}
        />
        <Select
          aria-label="Durum filtresi"
          options={STATUS_FILTER_OPTIONS}
          value={filters.status}
          onChange={(event) => changeFilter('status', event.target.value)}
        />
      </div>

      <Card padding="none" className="overflow-hidden">
        <Table
          caption="Akademideki mentor ve mentee'ler"
          columns={columns}
          rows={table.rows}
          sort={table.sort}
          onSortChange={table.setSort}
          emptyState={
            <EmptyState
              icon={<Icon3D name="magnifying-glass" size={64} alt="" />}
              title={hasFilters ? 'Aramana uygun kullanıcı yok' : 'Henüz kullanıcı yok'}
              description={
                hasFilters
                  ? 'Farklı bir isim ya da filtre deneyebilirsin.'
                  : 'Davet ettiğin kişiler kayıt olunca burada görünecek.'
              }
              action={
                hasFilters && (
                  <Button variant="ghost" onClick={() => setFilters(EMPTY_FILTERS)}>
                    Filtreleri temizle
                  </Button>
                )
              }
            />
          }
        />
      </Card>

      <Pagination
        page={table.page}
        pageCount={table.pageCount}
        onPageChange={table.setPage}
        totalItems={table.totalItems}
        pageSize={table.pageSize}
      />
    </div>
  )
}

function InvitesTab({ invites, onCancel, onInvite }) {
  if (invites.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<Icon3D name="envelope" size={64} alt="" />}
          title="Bekleyen davet yok"
          description="Oluşturduğun davetler, kişi kayıt olana kadar burada görünür."
          action={<Button onClick={onInvite}>Davet et</Button>}
        />
      </Card>
    )
  }

  const columns = [
    { key: 'email', header: 'E-posta' },
    { key: 'role', header: 'Rol', render: (invite) => ROLE_LABELS[invite.role] ?? invite.role },
    {
      key: 'code',
      header: 'Davet kodu',
      render: (invite) => <code className="font-bold">{invite.code}</code>,
    },
    { key: 'createdAt', header: 'Oluşturulma', render: (invite) => formatDate(invite.createdAt) },
    {
      key: 'actions',
      header: <span className="sr-only">İşlem</span>,
      align: 'right',
      render: (invite) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copyText(buildInviteLink(invite.code), 'Kayıt linki kopyalandı')}
          >
            <Copy size={16} aria-hidden="true" />
            Linki kopyala
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onCancel(invite)}>
            İptal et
          </Button>
        </div>
      ),
    },
  ]

  return (
    <Card padding="none" className="overflow-hidden">
      <Table caption="Bekleyen davetler" columns={columns} rows={invites} />
    </Card>
  )
}

/* ---------- Sayfa ---------- */

export default function Users() {
  const { academyId } = useAuth()
  // Bildirimden gelince (?status=freeze) dondurma talepleri filtreli açılır
  const [searchParams] = useSearchParams()
  const statusParam = searchParams.get('status') ?? ''
  const initialStatus = STATUS_FILTER_VALUES.includes(statusParam) ? statusParam : ''
  const [data, setData] = useState({ users: [], pendingInvites: [] })
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('users')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [confirm, setConfirm] = useState(null) // { type: 'status' | 'cancel', item }
  const [saving, setSaving] = useState(false)

  const refresh = () =>
    loadUsersData(academyId)
      .then(setData)
      .catch(() => toast.error('Kullanıcılar yüklenemedi. Lütfen sayfayı yenile.'))

  useEffect(() => {
    let ignore = false
    loadUsersData(academyId)
      .then((next) => {
        if (!ignore) setData(next)
      })
      .catch(() => {
        if (!ignore) toast.error('Kullanıcılar yüklenemedi. Lütfen sayfayı yenile.')
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [academyId])

  const handleInvited = (created) => {
    toast.success(
      created.length === 1 ? 'Davet oluşturuldu' : `${created.length} davet oluşturuldu`,
    )
    refresh()
  }

  const handleConfirm = async () => {
    const { type, item } = confirm
    setSaving(true)
    try {
      if (type === 'status') {
        const next = item.status === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE
        // Pasifleştirince varsa dondurma talebi de karşılanmış olur ve kapanır
        const changes =
          next === STATUS.INACTIVE
            ? { status: next, freeze_requested_at: null, freeze_reason: null }
            : { status: next }
        await updateProfile(academyId, item.id, changes)
        setData((prev) => ({
          ...prev,
          users: prev.users.map((user) =>
            user.id === item.id
              ? {
                  ...user,
                  status: next,
                  ...(next === STATUS.INACTIVE && { freezeRequestedAt: null, freezeReason: '' }),
                }
              : user,
          ),
        }))
        toast.success(
          next === STATUS.INACTIVE ? `${item.name} pasifleştirildi` : `${item.name} yeniden aktif`,
        )
      } else {
        await deleteInvitation(academyId, item.id)
        setData((prev) => ({
          ...prev,
          pendingInvites: prev.pendingInvites.filter((invite) => invite.id !== item.id),
        }))
        toast.success('Davet iptal edildi')
      }
      setConfirm(null)
    } catch {
      toast.error('İşlem tamamlanamadı. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  const confirmText = (() => {
    if (!confirm) return {}
    const { type, item } = confirm
    if (type === 'cancel') {
      return {
        title: 'Davet iptal edilsin mi?',
        description: `${item.email} artık bu kodla kayıt olamaz.`,
        confirmLabel: 'Daveti iptal et',
        tone: 'danger',
      }
    }
    return item.status === STATUS.ACTIVE
      ? {
          title: `${item.name} pasifleştirilsin mi?`,
          description: [
            hasFreezeRequest(item) &&
              `Hesabını dondurma talebinde bulundu${item.freezeReason ? ` (Gerekçe: ${item.freezeReason})` : ''}. Pasifleştirince talep kapanır.`,
            'Pasif kullanıcı giriş yapamaz. Verileri silinmez, istediğin zaman yeniden aktifleştirebilirsin.',
          ]
            .filter(Boolean)
            .join(' '),
          confirmLabel: 'Pasifleştir',
          tone: 'danger',
        }
      : {
          title: `${item.name} aktifleştirilsin mi?`,
          description: 'Kullanıcı yeniden giriş yapabilir.',
          confirmLabel: 'Aktifleştir',
          tone: 'primary',
        }
  })()

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-h1">Kullanıcılar</h1>
          <p className="text-muted">Akademindeki mentor ve mentee&apos;ler</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setBulkOpen(true)}>
            <UsersIcon size={18} aria-hidden="true" />
            Toplu davet
          </Button>
          <Button onClick={() => setInviteOpen(true)}>
            <Mail size={18} aria-hidden="true" />
            Davet et
          </Button>
        </div>
      </header>

      {loading ? (
        <UsersSkeleton />
      ) : (
        <Tabs
          label="Kullanıcı yönetimi"
          value={tab}
          onChange={setTab}
          items={[
            {
              value: 'users',
              label: 'Kullanıcılar',
              count: data.users.length,
              content: (
                <UsersTab
                  key={initialStatus}
                  initialStatus={initialStatus}
                  users={data.users}
                  onToggleStatus={(user) => setConfirm({ type: 'status', item: user })}
                />
              ),
            },
            {
              value: 'invites',
              label: 'Bekleyen davetler',
              count: data.pendingInvites.length,
              content: (
                <InvitesTab
                  invites={data.pendingInvites}
                  onCancel={(invite) => setConfirm({ type: 'cancel', item: invite })}
                  onInvite={() => setInviteOpen(true)}
                />
              ),
            },
          ]}
        />
      )}

      <InviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvited={handleInvited}
      />
      <BulkInvite open={bulkOpen} onClose={() => setBulkOpen(false)} onInvited={handleInvited} />
      <ConfirmDialog
        open={Boolean(confirm)}
        {...confirmText}
        loading={saving}
        onConfirm={handleConfirm}
        onCancel={() => !saving && setConfirm(null)}
      />
    </section>
  )
}
