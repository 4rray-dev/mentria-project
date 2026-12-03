import { Bar, BarChart, CartesianGrid, LabelList, Tooltip, XAxis, YAxis } from 'recharts'
import ChartCard from './ChartCard.jsx'
import ChartTooltip from './ChartTooltip.jsx'
import { ANIMATE, AXIS_PROPS, VALUE_LABEL_PROPS, useChartColors } from './chartTheme.js'

const ROW_HEIGHT = 44
const MAX_NAME_LENGTH = 14

// Uzun isimler mobilde eksene sığsın; tam ad üzerine gelince kutuda görünür
const shortName = (name) =>
  name.length > MAX_NAME_LENGTH ? `${name.slice(0, MAX_NAME_LENGTH - 1)}…` : name

/** Mentor bazında yük dağılımı (yatay çubuk). mentors: computeMentorLoad sonucu */
export default function MentorLoadChart({ mentors }) {
  const colors = useChartColors()
  const total = mentors.reduce((sum, mentor) => sum + mentor.sessions, 0)
  const nameById = new Map(mentors.map((mentor) => [mentor.id, mentor.name]))
  const height = Math.max(160, mentors.length * ROW_HEIGHT + 24)

  return (
    <ChartCard
      title="Mentor bazında yük"
      description="Seçilen aralıkta mentor başına görüşme sayısı (iptaller hariç)"
      empty={total === 0}
      emptyTitle="Bu aralıkta görüşme yok"
      summary={mentors.map((mentor) => `${mentor.name}: ${mentor.sessions} görüşme`).join(', ')}
      height={height}
    >
      <BarChart data={mentors} layout="vertical" margin={{ top: 0, right: 32, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={colors.grid} />
        <XAxis type="number" allowDecimals={false} {...AXIS_PROPS} />
        <YAxis
          type="category"
          dataKey="id"
          width={104}
          tickFormatter={(id) => shortName(nameById.get(id) ?? '')}
          {...AXIS_PROPS}
        />
        <Tooltip
          cursor={{ fill: colors.grid, opacity: 0.5 }}
          content={(props) => (
            <ChartTooltip
              {...props}
              title={(mentor) => mentor.name}
              lines={(mentor) => [
                `${mentor.sessions} görüşme · ${mentor.completed} tamamlandı`,
                `${mentor.menteeCount} / ${mentor.capacity} mentee`,
              ]}
            />
          )}
        />
        <Bar
          dataKey="sessions"
          name="Görüşme"
          fill={colors.bar}
          stroke={colors.barOutline}
          radius={[0, 4, 4, 0]}
          maxBarSize={28}
          isAnimationActive={ANIMATE}
        >
          <LabelList dataKey="sessions" position="right" {...VALUE_LABEL_PROPS} />
        </Bar>
      </BarChart>
    </ChartCard>
  )
}
