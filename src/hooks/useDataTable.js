import { useMemo, useState } from 'react'
import { sortRows } from '../utils/sortRows.js'

/**
 * Table + Pagination'ı birlikte çalıştırır: önce tüm veri sıralanır, sonra sayfalanır.
 *
 * const table = useDataTable({ rows, columns, pageSize: 10 })
 * <Table columns={columns} rows={table.rows} sort={table.sort} onSortChange={table.setSort} />
 * <Pagination page={table.page} pageCount={table.pageCount} onPageChange={table.setPage}
 *   totalItems={table.totalItems} pageSize={table.pageSize} />
 *
 * Arama veya filtre değiştiğinde 1. sayfaya dönmek için değişikliği yapan yerde table.setPage(1) çağır:
 * onValueChange={(text) => { setQuery(text); table.setPage(1) }}
 */
export function useDataTable({ rows, columns, pageSize = 10, initialSort = null }) {
  const [sort, setSortState] = useState(initialSort)
  const [page, setPage] = useState(1)

  const sortedRows = useMemo(() => sortRows(rows, sort, columns), [rows, sort, columns])
  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  // Veri azalırsa sayfa numarası son sayfayı geçmesin
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize

  // Sıralama değişince ilk sayfaya dön
  const setSort = (next) => {
    setSortState(next)
    setPage(1)
  }

  return {
    rows: sortedRows.slice(start, start + pageSize),
    sort,
    setSort,
    page: currentPage,
    setPage,
    pageCount,
    pageSize,
    totalItems: sortedRows.length,
  }
}
