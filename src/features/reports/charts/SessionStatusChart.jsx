import { Bar, BarChart, CartesianGrid, LabelList, Tooltip, XAxis, YAxis } from 'recharts'
import ChartCard from './ChartCard.jsx'
import ChartTooltip from './ChartTooltip.jsx'
import { ANIMATE, AXIS_PROPS, VALUE_LABEL_PROPS, useChartColors } from './chartTheme.js'

/** Görüşme durum dağılımı (çubuk). items: computeStatusDistribution sonucu */
export default function SessionStatusChart({ items }) {
  const colors = useChartColors()
  const total = items.reduce((sum, item) => sum + item.count, 0)
  const percent = (count) => (total > 0 ? Math.round((count / total) * 100) : 0)

  return (
    <ChartCard
      title="Görüşme durum dağılımı"
      description="Seçilen aralıktaki görüşmelerin son durumu"
      empty={total === 0}
      emptyTitle="Bu aralıkta görüşme yok"
      summary={items.map((item) => `${item.label}: ${item.count}`).join(', ')}
    >
      <BarChart data={items} margin={{ top: 24, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={colors.grid} />
        <XAxis dataKey="label" interval={0} {...AXIS_PROPS} />
        <YAxis allowDecimals={false} width={32} {...AXIS_PROPS} />
        <Tooltip
          cursor={{ fill: colors.grid, opacity: 0.5 }}
          content={(props) => (
            <ChartTooltip
              {...props}
              title={(item) => item.label}
              lines={(item) => [`${item.count} görüşme · %${percent(item.count)}`]}
            />
          )}
        />
        <Bar
          dataKey="count"
          name="Görüşme"
          fill={colors.bar}
          stroke={colors.barOutline}
          radius={[4, 4, 0, 0]}
          maxBarSize={56}
          isAnimationActive={ANIMATE}
        >
          <LabelList dataKey="count" position="top" {...VALUE_LABEL_PROPS} />
        </Bar>
      </BarChart>
    </ChartCard>
  )
}
