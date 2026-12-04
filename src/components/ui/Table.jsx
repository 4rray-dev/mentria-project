import { useState } from 'react'
import { cn } from '../../utils/cn.js'
import { sortRows } from '../../utils/sortRows.js'
import { SortIcon } from './icons.jsx'

const alignments = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

/**
 * Veri tablosu. Başlığı sortable olan sütunlara tıklanınca artan/azalan sıralanır.
 *
 * columns: [{ key, header, sortable, align, render(row), sortValue(row) }]
 * rows: veri dizisi · rowKey: benzersiz alan (varsayılan 'id')
 *
 * Sayfalama ile birlikte kullanırken useDataTable hook'u ile sort + onSortChange ver
 * (böylece sıralama tüm veriye uygulanır, sadece görünen sayfaya değil).
 */
export default function Table({
  columns,
  rows,
  rowKey = 'id',
  sort,
  onSortChange,
  caption,
  emptyState,
  className,
}) {
  const [internalSort, setInternalSort] = useState(null)
  const controlled = onSortChange !== undefined
  const activeSort = controlled ? sort : internalSort
  const visibleRows = controlled ? rows : sortRows(rows, activeSort, columns)

  const handleSort = (key) => {
    const next =
      activeSort?.key === key && activeSort.direction === 'asc'
        ? { key, direction: 'desc' }
        : { key, direction: 'asc' }
    if (controlled) onSortChange(next)
    else setInternalSort(next)
  }

  return (
    <div
      className={cn(
        'relative overflow-x-auto rounded-card border border-line bg-surface',
        className,
      )}
    >
      <table className="w-full min-w-max text-left">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-b border-line text-small text-muted">
          <tr>
            {columns.map((column) => {
              const isSorted = activeSort?.key === column.key
              let ariaSort
              if (isSorted) ariaSort = activeSort.direction === 'asc' ? 'ascending' : 'descending'
              else if (column.sortable) ariaSort = 'none'

              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={cn('px-4 py-3 font-medium', alignments[column.align])}
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(column.key)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-input hover:text-ink focus-ring',
                        isSorted && 'text-ink',
                      )}
                    >
                      {column.header}
                      <SortIcon direction={isSorted ? activeSort.direction : null} />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {visibleRows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="p-0">
                {emptyState ?? (
                  <p className="px-4 py-10 text-center text-muted">Kayıt bulunamadı.</p>
                )}
              </td>
            </tr>
          ) : (
            visibleRows.map((row) => (
              <tr key={row[rowKey]} className="border-b border-line last:border-0 hover:bg-page">
                {columns.map((column) => (
                  <td key={column.key} className={cn('px-4 py-3', alignments[column.align])}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
