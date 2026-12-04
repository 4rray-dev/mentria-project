import { Bar, BarChart, CartesianGrid, LabelList, Tooltip, XAxis, YAxis } from 'recharts'
import ChartCard from './ChartCard.jsx'
import ChartTooltip from './ChartTooltip.jsx'
import { ANIMATE, AXIS_PROPS, VALUE_LABEL_PROPS, useChartColors } from './chartTheme.js'

const ROW_HEIGHT = 44
const MAX_NAME_LENGTH = 14

const shortName = (name) =>
  name.length > MAX_NAME_LENGTH ? `${name.slice(0, MAX_NAME_LENGTH - 1)}…` : name

/**
 * Uzmanlık alanına göre hedef tamamlama (çubuk). groups: computeGoalCompletionByExpertise sonucu
 * Alan adları uzun olabildiği için çubuklar yatay: mobilde yazılar üst üste binmez.
 */
export default function GoalCompletionChart({ groups }) {
  const colors = useChartColors()
  const height = Math.max(160, groups.length * ROW_HEIGHT + 32)

  return (
    <ChartCard
      title="Uzmanlık alanına göre hedef tamamlama"
      description="Aralıkta oluşturulan hedeflerde tamamlanan adım oranı (hedef başına ortalama)"
      empty={groups.length === 0}
      emptyTitle="Bu aralıkta hedef yok"
      emptyDescription="Seçilen aralıkta adımı olan bir hedef oluşturulmamış."
      summary={groups.map((group) => `${group.expertise}: %${group.completion}`).join(', ')}
      height={height}
    >
      <BarChart data={groups} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={colors.grid} />
        <XAxis
          type="number"
          domain={[0, 100]}
          ticks={[0, 25, 50, 75, 100]}
          tickFormatter={(value) => `%${value}`}
          {...AXIS_PROPS}
        />
        <YAxis
          type="category"
          dataKey="expertise"
          width={104}
          tickFormatter={shortName}
          {...AXIS_PROPS}
        />
        <Tooltip
          cursor={{ fill: colors.grid, opacity: 0.5 }}
          content={(props) => (
            <ChartTooltip
              {...props}
              title={(group) => group.expertise}
              lines={(group) => [`%${group.completion} tamamlandı`, `${group.goalCount} hedef`]}
            />
          )}
        />
        <Bar
          dataKey="completion"
          name="Tamamlama"
          fill={colors.bar}
          stroke={colors.barOutline}
          radius={[0, 4, 4, 0]}
          maxBarSize={28}
          isAnimationActive={ANIMATE}
        >
          <LabelList
            dataKey="completion"
            position="right"
            formatter={(value) => `%${value}`}
            {...VALUE_LABEL_PROPS}
          />
        </Bar>
      </BarChart>
    </ChartCard>
  )
}
