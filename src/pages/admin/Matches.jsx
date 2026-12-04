import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  Icon3D,
  Modal,
  Pagination,
  ProgressBar,
  Skeleton,
  StatusTag,
  Table,
  Tabs,
  Textarea,
} from '../../components/ui'
import MatchModal from '../../features/admin/MatchModal.jsx'
import { buildMatchState, endMatch, loadMatchData } from '../../features/admin/matching.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDataTable } from '../../hooks/useDataTable.js'
import { toast } from '../../hooks/useToast.js'

const PAGE_SIZE = 10
const MIN_REASON_LENGTH = 10

const dateFormat = new Intl.DateTimeFormat('tr', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const formatDate = (iso) => dateFormat.format(new Date(iso))

/* ---------- Parçalar ---------- */

function PersonCell({ profile, name }) {
  return (
    <Link
      to={`/profile/${profile.id}`}
      className="flex items-center gap-3 rounded-input font-bold hover:underline focus-ring"
    >
      <Avatar name={name} src={profile.avatar_url} size="sm" />
      {name}
    </Link>
  )
}

function MatchesSkeleton() {
  return (
    <Card className="space-y-3" aria-busy="true">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </Card>
  )
}

function ActiveMatchesTab({ matches, onEnd, onCreate }) {
  const columns = [
    {
      key: 'mentorName',
      header: 'Mentor',
      sortable: true,
      render: (match) => <PersonCell profile={match.mentor} name={match.mentorName} />,
    },
    {
      key: 'menteeName',
      header: 'Mentee',
      sortable: true,
      render: (match) => <PersonCell profile={match.mentee} name={match.menteeName} />,
    },
    {
      key: 'startedAt',
      header: 'Başlangıç',
      sortable: true,
      render: (match) => formatDate(match.startedAt),
    },
    { key: 'sessionCount', header: 'Görüşme', sortable: true, align: 'right' },
    {
      key: 'progress',
      header: 'İlerleme',
      sortable: true,
      sortValue: (match) => match.progress ?? -1,
      render: (match) =>
        match.progress === null ? (
          <span className="text-muted">Hedef yok</span>
        ) : (
          <ProgressBar value={match.progress} size="sm" className="min-w-32" />
        ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">İşlem</span>,
      align: 'right',
      render: (match) => (
        <Button variant="ghost" size="sm" onClick={() => onEnd(match)}>
          Sonlandır
        </Button>
      ),
    },
  ]

  const table = useDataTable({
    rows: matches,
    columns,
    pageSize: PAGE_SIZE,
    initialSort: { key: 'startedAt', direction: 'desc' },
  })

  if (matches.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<Icon3D name="handshake" size={64} alt="" />}
          title="Aktif eşleşme yok"
          description="Mentorlar talepleri kabul ettiğinde ya da sen eşleştirdiğinde burada görünür."
          action={<Button onClick={onCreate}>Manuel eşleşme</Button>}
        />
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card padding="none" className="overflow-hidden">
        <Table
          caption="Aktif mentor-mentee eşleşmeleri"
          columns={columns}
          rows={table.rows}
          sort={table.sort}
          onSortChange={table.setSort}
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

function UnmatchedTab({ mentees, onMatch }) {
  if (mentees.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<Icon3D name="check-mark" size={64} alt="" />}
          title="Eşleşmemiş mentee yok"
          description="Akademindeki tüm mentee'lerin en az bir mentoru var."
        />
      </Card>
    )
  }

  const columns = [
    {
      key: 'name',
      header: 'Mentee',
      sortable: true,
      render: (mentee) => <PersonCell profile={mentee.profile} name={mentee.name} />,
    },
    { key: 'email', header: 'E-posta', sortable: true },
    {
      key: 'createdAt',
      header: 'Kayıt tarihi',
      sortable: true,
      render: (mentee) => formatDate(mentee.createdAt),
    },
    {
      key: 'pendingCount',
      header: 'Bekleyen talep',
      sortable: true,
      align: 'right',
      render: (mentee) =>
        mentee.pendingCount > 0 ? (
          <StatusTag label={String(mentee.pendingCount)} tone="warning" />
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">İşlem</span>,
      align: 'right',
      render: (mentee) =>
        mentee.isActive ? (
          <Button variant="secondary" size="sm" onClick={() => onMatch(mentee.id)}>
            Eşleştir
          </Button>
        ) : (
          <StatusTag label="Pasif" tone="neutral" />
        ),
    },
  ]

  return (
    <Card padding="none" className="overflow-hidden">
      <Table caption="Eşleşmemiş mentee'ler" columns={columns} rows={mentees} />
    </Card>
  )
}

function EndMatchModal({ match, onClose, onConfirm }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const reasonRef = useRef(null)

  const close = () => {
    if (saving) return
    setReason('')
    setError('')
    onClose()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (reason.trim().length < MIN_REASON_LENGTH) {
      setError(`Gerekçeyi en az ${MIN_REASON_LENGTH} karakterle yaz.`)
      reasonRef.current?.focus()
      return
    }
    setSaving(true)
    try {
      await onConfirm(reason.trim())
      setReason('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={Boolean(match)}
      onClose={close}
      title="Eşleşme sonlandırılsın mı?"
      description={match ? `${match.mentorName} · ${match.menteeName}` : undefined}
      initialFocusRef={reasonRef}
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <ul className="list-disc space-y-1 pl-5 text-small text-muted">
          <li>Eşleşme iki tarafın ekranından kalkar, ikisine de bildirim gider.</li>
          {match?.upcomingCount > 0 && (
            <li>Planlanmış {match.upcomingCount} görüşme iptal edilir.</li>
          )}
          <li>Görüşme notları ve hedefler silinmez.</li>
        </ul>
        <Textarea
          ref={reasonRef}
          label="Gerekçe"
          rows={4}
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
            if (error) setError('')
          }}
          error={error}
          hint={`En az ${MIN_REASON_LENGTH} karakter. Raporlarda kullanılır.`}
          required
        />
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={close} disabled={saving}>
            Vazgeç
          </Button>
          <Button type="submit" variant="danger" loading={saving}>
            Sonlandır
          </Button>
        </div>
      </form>
    </Modal>
  )
}

/* ---------- Sayfa ---------- */

export default function Matches() {
  const { academyId } = useAuth()
  const [state, setState] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('active')
  const [matchModal, setMatchModal] = useState({ open: false, menteeId: '', key: 0 })
  const [ending, setEnding] = useState(null)

  const refresh = () =>
    loadMatchData(academyId)
      .then((data) => setState(buildMatchState(data, new Date())))
      .catch(() => toast.error('Eşleşmeler yüklenemedi. Lütfen sayfayı yenile.'))

  useEffect(() => {
    let ignore = false
    loadMatchData(academyId)
      .then((data) => {
        if (!ignore) setState(buildMatchState(data, new Date()))
      })
      .catch(() => {
        if (!ignore) toast.error('Eşleşmeler yüklenemedi. Lütfen sayfayı yenile.')
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [academyId])

  const openMatchModal = (menteeId = '') =>
    setMatchModal((prev) => ({ open: true, menteeId, key: prev.key + 1 }))
  const closeMatchModal = () => setMatchModal((prev) => ({ ...prev, open: false }))

  const handleMatched = () => {
    closeMatchModal()
    toast.success('Eşleşme oluşturuldu, iki tarafa da bildirim gitti')
    setTab('active')
    refresh()
  }

  const handleEnd = async (reason) => {
    try {
      const result = await endMatch(academyId, { matchId: ending.id, reason })
      if (result.warning) {
        toast.warning(result.warning)
      } else {
        toast.success(
          result.cancelledSessions > 0
            ? `Eşleşme sonlandırıldı, ${result.cancelledSessions} görüşme iptal edildi`
            : 'Eşleşme sonlandırıldı',
        )
      }
      setEnding(null)
      refresh()
    } catch {
      toast.error('Eşleşme sonlandırılamadı. Lütfen tekrar dene.')
    }
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-h1">Eşleşmeler</h1>
          <p className="text-muted">Mentor-mentee eşleşmelerini yönet</p>
        </div>
        <Button onClick={() => openMatchModal()} disabled={!state}>
          <Plus size={18} aria-hidden="true" />
          Manuel eşleşme
        </Button>
      </header>

      {loading ? (
        <MatchesSkeleton />
      ) : !state ? (
        <Card>
          <EmptyState
            icon={<Icon3D name="handshake" size={64} alt="" />}
            title="Veriler yüklenemedi"
            description="Sayfayı yenileyip tekrar deneyebilirsin."
          />
        </Card>
      ) : (
        <Tabs
          label="Eşleşmeler"
          value={tab}
          onChange={setTab}
          items={[
            {
              value: 'active',
              label: 'Aktif eşleşmeler',
              count: state.matches.length,
              content: (
                <ActiveMatchesTab
                  matches={state.matches}
                  onEnd={setEnding}
                  onCreate={() => openMatchModal()}
                />
              ),
            },
            {
              value: 'unmatched',
              label: "Eşleşmemiş mentee'ler",
              count: state.unmatchedMentees.length,
              content: <UnmatchedTab mentees={state.unmatchedMentees} onMatch={openMatchModal} />,
            },
          ]}
        />
      )}

      {state && (
        <MatchModal
          key={matchModal.key}
          open={matchModal.open}
          initialMenteeId={matchModal.menteeId}
          academyId={academyId}
          state={state}
          onClose={closeMatchModal}
          onMatched={handleMatched}
          onStale={refresh}
        />
      )}
      <EndMatchModal match={ending} onClose={() => setEnding(null)} onConfirm={handleEnd} />
    </section>
  )
}
