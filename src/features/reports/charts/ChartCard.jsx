import { ResponsiveContainer } from 'recharts'
import { Card, EmptyState, Icon3D } from '../../../components/ui'

/**
 * Grafik kartı: başlık + açıklama + grafik ya da boş durum.
 * Grafik kartın genişliğine uyar (ResponsiveContainer); kart min-w-0 olduğu için mobilde taşmaz.
 *
 * <ChartCard title="..." description="..." empty={toplam === 0} summary="Ekran okuyucu özeti" height={256}>
 *   <BarChart data={...}>...</BarChart>
 * </ChartCard>
 */
export default function ChartCard({
  title,
  description,
  empty,
  emptyTitle = 'Gösterilecek veri yok',
  emptyDescription = 'Tarih aralığını genişletmeyi ya da filtreleri temizlemeyi deneyebilirsin.',
  summary,
  height = 256,
  children,
}) {
  return (
    <Card as="figure" padding="md" className="flex min-w-0 flex-col gap-4">
      <figcaption className="space-y-1">
        <h3 className="text-h3">{title}</h3>
        {description && <p className="text-small text-muted">{description}</p>}
      </figcaption>

      {empty ? (
        <EmptyState
          className="py-6"
          icon={<Icon3D name="bar-chart" size={48} alt="" />}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <>
          {summary && <p className="sr-only">{summary}</p>}
          <div className="w-full min-w-0" style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
              {children}
            </ResponsiveContainer>
          </div>
        </>
      )}
    </Card>
  )
}
