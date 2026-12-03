import { useId } from 'react'
import { Avatar, EmptyState, Icon3D, Table } from '../../components/ui'
import { useDataTable } from '../../hooks/useDataTable.js'

const formatRating = (value) => value.toLocaleString('tr', { minimumFractionDigits: 1 })

const columns = [
  {
    key: 'name',
    header: 'Mentor',
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.name} src={row.avatarUrl} size="sm" />
        <div>
          <p className="font-medium">{row.name}</p>
          {row.expertise.length > 0 && (
            <p className="text-small text-muted">{row.expertise.join(', ')}</p>
          )}
        </div>
      </div>
    ),
  },
  {
    key: 'menteeCount',
    header: 'Mentee',
    sortable: true,
    align: 'right',
    render: (row) => (
      <span>
        {row.menteeCount} <span className="text-small text-muted">/ {row.capacity}</span>
      </span>
    ),
  },
  { key: 'sessions', header: 'Görüşme', sortable: true, align: 'right' },
  { key: 'completed', header: 'Tamamlanan', sortable: true, align: 'right' },
  {
    key: 'ratingAverage',
    header: 'Ort. puan',
    sortable: true,
    align: 'right',
    render: (row) =>
      row.ratingAverage === null ? (
        <span className="text-muted">—</span>
      ) : (
        <span>
          {formatRating(row.ratingAverage)}{' '}
          <span className="text-small text-muted">({row.ratingCount})</span>
        </span>
      ),
  },
]

/**
 * Mentor performans tablosu. rows: computeMentorPerformance sonucu
 * Mentee sayısı bugünkü eşleşmelerden; görüşme ve puan seçilen tarih aralığından.
 */
export default function MentorPerformanceTable({ rows }) {
  const headingId = useId()
  // Sıralama ok işaretiyle baştan görünsün: varsayılan isme göre A→Z (sayfalama yok, mentor sayısı az)
  const table = useDataTable({
    rows,
    columns,
    pageSize: Math.max(rows.length, 1),
    initialSort: { key: 'name', direction: 'asc' },
  })

  return (
    <section className="space-y-3" aria-labelledby={headingId}>
      <div className="space-y-1">
        <h2 id={headingId} className="text-h3">
          Mentor performansı
        </h2>
        <p className="text-small text-muted">
          Mentee: bugünkü eşleşme / kontenjan · Görüşme ve puan: seçilen aralıktan
        </p>
      </div>
      <Table
        columns={columns}
        rows={table.rows}
        sort={table.sort}
        onSortChange={table.setSort}
        caption="Mentor performans tablosu"
        emptyState={
          <EmptyState
            icon={<Icon3D name="mentor" size={48} alt="" />}
            title="Bu filtrelerle mentor yok"
            description="Mentor ya da uzmanlık filtresini temizlemeyi deneyebilirsin."
          />
        }
      />
    </section>
  )
}
