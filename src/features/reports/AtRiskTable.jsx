import { useId } from 'react'
import { Avatar, EmptyState, Icon3D, Pagination, StatusTag, Table } from '../../components/ui'
import { useDataTable } from '../../hooks/useDataTable.js'
import { AT_RISK_DAYS, OVERDUE_STEP_DAYS } from '../../utils/reportCalculations.js'

const PAGE_SIZE = 8
const LONG_GAP_DAYS = 30 // bundan uzun süredir görüşmeyen kırmızı görünür

const dateLabel = new Intl.DateTimeFormat('tr', { day: 'numeric', month: 'short', year: 'numeric' })

const columns = [
  {
    key: 'name',
    header: 'Mentee',
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.name} src={row.avatarUrl} size="sm" />
        <span className="font-medium">{row.name}</span>
      </div>
    ),
  },
  {
    key: 'mentors',
    header: 'Mentor',
    sortable: true,
    sortValue: (row) => row.mentors.join(', '),
    render: (row) => row.mentors.join(', '),
  },
  {
    key: 'days',
    header: 'Görüşmesiz süre',
    sortable: true,
    // Hiç görüşmemiş olan en uzun süre sayılır
    sortValue: (row) => row.days ?? Infinity,
    render: (row) =>
      row.days === null ? (
        <StatusTag label="Hiç görüşmedi" tone="danger" />
      ) : (
        <StatusTag
          label={`${row.days} gün`}
          tone={row.days >= LONG_GAP_DAYS ? 'danger' : 'warning'}
        />
      ),
  },
  {
    key: 'lastSessionAt',
    header: 'Son görüşme',
    sortable: true,
    render: (row) =>
      row.lastSessionAt ? (
        dateLabel.format(new Date(row.lastSessionAt))
      ) : (
        <span className="text-muted">—</span>
      ),
  },
  {
    key: 'overdueSteps',
    header: 'Gecikmiş adım',
    sortable: true,
    align: 'right',
    render: (row) =>
      row.overdueSteps > 0 ? (
        <StatusTag label={`${row.overdueSteps} adım`} tone="danger" />
      ) : (
        <span className="text-muted">Yok</span>
      ),
  },
]

/**
 * Risk altındaki mentee'ler. rows: computeAtRiskMentees sonucu
 * Tarih aralığından bağımsız, bugünkü duruma göre; mentor ve uzmanlık filtresi uygulanır.
 */
export default function AtRiskTable({ rows }) {
  const headingId = useId()
  const table = useDataTable({
    rows,
    columns,
    pageSize: PAGE_SIZE,
    initialSort: { key: 'days', direction: 'desc' },
  })

  return (
    <section className="space-y-3" aria-labelledby={headingId}>
      <div className="space-y-1">
        <h2 id={headingId} className="text-h3">
          Risk altındaki mentee&apos;ler {rows.length > 0 && `(${rows.length})`}
        </h2>
        <p className="text-small text-muted">
          Eşleşmiş olup {AT_RISK_DAYS}+ gündür (ya da hiç) görüşme yapmayanlar · bugünkü duruma göre
          · Gecikmiş adım: {OVERDUE_STEP_DAYS} günü geçmiş, tamamlanmamış hedef adımı
        </p>
      </div>
      <Table
        columns={columns}
        rows={table.rows}
        sort={table.sort}
        onSortChange={table.setSort}
        caption="Risk altındaki mentee'ler"
        emptyState={
          <EmptyState
            icon={<Icon3D name="party-popper" size={48} alt="" />}
            title="Risk altında mentee yok"
            description={`Eşleşmiş tüm mentee'ler son ${AT_RISK_DAYS} gün içinde görüşme yaptı.`}
          />
        }
      />
      {table.pageCount > 1 && (
        <Pagination
          page={table.page}
          pageCount={table.pageCount}
          onPageChange={table.setPage}
          totalItems={table.totalItems}
          pageSize={table.pageSize}
        />
      )}
    </section>
  )
}
