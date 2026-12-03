/**
 * Grafiklerin üzerine gelince açılan kutu. Recharts'ın Tooltip content'ine verilir:
 * <Tooltip content={(props) => <ChartTooltip {...props} title={(row) => row.name} lines={(row) => [...]} />} />
 * title / lines: grafiğin veri satırını alıp başlığı ve satırları döner.
 */
export default function ChartTooltip({ active, payload, title, lines }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload

  return (
    <div className="rounded-input border border-line bg-surface px-3 py-2 text-small shadow-soft">
      <p className="font-semibold text-ink">{title(row)}</p>
      {lines(row).map((line) => (
        <p key={line} className="text-muted">
          {line}
        </p>
      ))}
    </div>
  )
}
