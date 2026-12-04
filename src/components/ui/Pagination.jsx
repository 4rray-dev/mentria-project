import { cn } from '../../utils/cn.js'
import { ChevronLeftIcon, ChevronRightIcon } from './icons.jsx'

// 1 … 4 5 6 … 12 biçiminde sayfa listesi
function getPageItems(page, pageCount) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1)
  const start = Math.max(2, page - 1)
  const end = Math.min(pageCount - 1, page + 1)
  const items = [1]
  if (start > 2) items.push('gap-start')
  for (let i = start; i <= end; i++) items.push(i)
  if (end < pageCount - 1) items.push('gap-end')
  items.push(pageCount)
  return items
}

const buttonBase =
  'flex size-9 items-center justify-center rounded-full text-small transition-colors focus-ring disabled:cursor-not-allowed disabled:opacity-40'

/**
 * <Pagination page={page} pageCount={10} onPageChange={setPage} totalItems={95} pageSize={10} />
 * totalItems + pageSize verilirse "11–20 / 95 kayıt" yazısı da gösterilir.
 */
export default function Pagination({
  page,
  pageCount,
  onPageChange,
  totalItems,
  pageSize,
  className,
}) {
  const showSummary = totalItems !== undefined && pageSize !== undefined
  if (pageCount <= 1 && !showSummary) return null

  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalItems)

  return (
    <nav
      aria-label="Sayfalama"
      className={cn('flex flex-wrap items-center justify-between gap-3', className)}
    >
      {showSummary && (
        <p className="text-small text-muted">
          {from}–{to} / {totalItems} kayıt
        </p>
      )}

      {pageCount > 1 && (
        <ul className="flex items-center gap-1">
          <li>
            <button
              type="button"
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              aria-label="Önceki sayfa"
              className={cn(buttonBase, 'text-ink hover:bg-line')}
            >
              <ChevronLeftIcon />
            </button>
          </li>
          {getPageItems(page, pageCount).map((item) =>
            typeof item === 'number' ? (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-label={`Sayfa ${item}`}
                  aria-current={item === page ? 'page' : undefined}
                  className={cn(
                    buttonBase,
                    item === page ? 'bg-brand font-bold text-on-brand' : 'text-ink hover:bg-line',
                  )}
                >
                  {item}
                </button>
              </li>
            ) : (
              <li key={item} aria-hidden="true" className="px-1 text-muted">
                …
              </li>
            ),
          )}
          <li>
            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={page === pageCount}
              aria-label="Sonraki sayfa"
              className={cn(buttonBase, 'text-ink hover:bg-line')}
            >
              <ChevronRightIcon />
            </button>
          </li>
        </ul>
      )}
    </nav>
  )
}
