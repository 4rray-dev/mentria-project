import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'
import ChartCard from './ChartCard.jsx'
import ChartTooltip from './ChartTooltip.jsx'
import { ANIMATE, AXIS_PROPS, useChartColors } from './chartTheme.js'

// Çok haftalı uzun aralıklarda noktalar kalabalık olmasın
const MAX_WEEKS_WITH_DOTS = 26

/** Haftalık görüşme trendi (çizgi). weeks: computeWeeklyTrend sonucu */
export default function WeeklySessionsChart({ weeks }) {
  const colors = useChartColors()
  const total = weeks.reduce((sum, week) => sum + week.total, 0)
  const labelByKey = new Map(weeks.map((week) => [week.key, week.label]))
  const peak = weeks.reduce((best, week) => (week.total > best.total ? week : best), weeks[0])
  const dot =
    weeks.length <= MAX_WEEKS_WITH_DOTS
      ? { r: 4, fill: colors.dot, stroke: colors.dotOutline, strokeWidth: 1.5 }
      : false

  return (
    <ChartCard
      title="Haftalık görüşme trendi"
      description="Seçilen aralıkta her hafta yapılan / planlanan görüşme sayısı"
      empty={total === 0}
      emptyTitle="Bu aralıkta görüşme yok"
      summary={
        peak
          ? `${weeks.length} haftada toplam ${total} görüşme. En yoğun hafta ${peak.label} (${peak.total} görüşme).`
          : undefined
      }
    >
      <LineChart data={weeks} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={colors.grid} />
        <XAxis
          dataKey="key"
          tickFormatter={(key) => labelByKey.get(key) ?? key}
          minTickGap={16}
          {...AXIS_PROPS}
        />
        <YAxis allowDecimals={false} width={32} {...AXIS_PROPS} />
        <Tooltip
          cursor={{ stroke: colors.grid }}
          content={(props) => (
            <ChartTooltip
              {...props}
              title={(week) => `${week.label} haftası`}
              lines={(week) => [`${week.total} görüşme`, `${week.completed} tamamlandı`]}
            />
          )}
        />
        <Line
          type="linear"
          dataKey="total"
          name="Görüşme"
          stroke={colors.line}
          strokeWidth={2}
          dot={dot}
          activeDot={{ r: 6, fill: colors.dot, stroke: colors.dotOutline, strokeWidth: 2 }}
          isAnimationActive={ANIMATE}
        />
      </LineChart>
    </ChartCard>
  )
}
