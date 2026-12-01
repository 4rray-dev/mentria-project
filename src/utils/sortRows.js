// Tablo satırlarını sıralar. Türkçe harf sırasına uyar (ç, ğ, ı, ö, ş, ü) ve sayıları doğru karşılaştırır.
const collator = new Intl.Collator('tr', { numeric: true, sensitivity: 'base' })

/**
 * sort: { key: 'name', direction: 'asc' | 'desc' } veya null
 * columns: sütunda sortValue(row) varsa sıralamada o değer kullanılır.
 * Boş değerler her zaman sona gider.
 */
export function sortRows(rows, sort, columns = []) {
  if (!sort) return rows
  const column = columns.find((col) => col.key === sort.key)
  const getValue = column?.sortValue ?? ((row) => row[sort.key])
  const factor = sort.direction === 'desc' ? -1 : 1

  return [...rows].sort((a, b) => {
    const x = getValue(a)
    const y = getValue(b)
    if (x == null && y == null) return 0
    if (x == null) return 1
    if (y == null) return -1
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * factor
    return collator.compare(String(x), String(y)) * factor
  })
}
