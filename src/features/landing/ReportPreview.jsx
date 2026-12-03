import { Icon3D } from '../../components/ui'
import { SectionHeading } from './InfoSections.jsx'

// Rapor ekranının (FE-22) sadeleştirilmiş görseli. Sayılar örnek veridir.
const KPIS = [
  { icon: 'calendar', value: '38', label: 'Toplam görüşme' },
  { icon: 'check-mark', value: '32', label: 'Tamamlanan' },
  { icon: 'handshake', value: '%91', label: 'Katılım oranı' },
  { icon: 'bullseye', value: '%50', label: 'Hedef tamamlama' },
]
const MONTHS = [
  { label: 'Eyl', value: 9 },
  { label: 'Eki', value: 13 },
  { label: 'Kas', value: 10 },
  { label: 'Ara', value: 14 },
]
const MAX = Math.max(...MONTHS.map((month) => month.value))

/** Raporlama bölümü: rapor ekranından örnek görünüm */
export default function ReportPreview() {
  return (
    <section
      aria-labelledby="report-title"
      className="mx-auto max-w-6xl space-y-10 px-4 py-16 md:px-8 md:py-24"
    >
      <SectionHeading
        id="report-title"
        eyebrow="Raporlama"
        title="Programın nabzı tek ekranda"
        description="Tarih aralığı, mentor ve uzmanlık alanına göre filtrele; görüşme, katılım ve hedef verilerini anında gör."
      />

      <figure className="mx-auto max-w-4xl">
        <div className="dark overflow-hidden rounded-card border border-line bg-page text-ink shadow-soft">
          {/* Pencere çubuğu */}
          <div
            aria-hidden="true"
            className="flex items-center gap-2 border-b border-line px-4 py-3"
          >
            <span className="size-3 rounded-full bg-line" />
            <span className="size-3 rounded-full bg-line" />
            <span className="size-3 rounded-full bg-line" />
            <span className="ml-3 text-small text-muted">mentria · Raporlar</span>
          </div>

          <div className="space-y-5 p-5 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-h2 font-extrabold">Raporlar</p>
              <ul
                className="flex flex-wrap gap-1 rounded-full border border-line p-1 text-small"
                aria-label="Tarih aralığı (örnek)"
              >
                {['Bu hafta', 'Bu ay', 'Son 3 ay', 'Özel'].map((label) => (
                  <li
                    key={label}
                    className={
                      label === 'Son 3 ay'
                        ? 'rounded-full bg-brand px-3 py-1 font-bold text-on-brand'
                        : 'px-3 py-1 text-muted'
                    }
                  >
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {KPIS.map((kpi) => (
                <li key={kpi.label} className="space-y-2 rounded-card bg-surface p-4">
                  <Icon3D name={kpi.icon} size={32} alt="" />
                  <p className="text-h1 font-extrabold">{kpi.value}</p>
                  <p className="text-small text-muted">{kpi.label}</p>
                </li>
              ))}
            </ul>

            <div className="rounded-card bg-surface p-4">
              <p className="mb-4 text-small font-bold">Aylara göre tamamlanan görüşmeler</p>
              <ul
                className="flex h-32 items-end gap-4"
                aria-label="Aylara göre tamamlanan görüşmeler (örnek)"
              >
                {MONTHS.map((month) => (
                  <li
                    key={month.label}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-small font-bold">{month.value}</span>
                    <span
                      aria-hidden="true"
                      className="w-full max-w-14 rounded-t-input bg-brand"
                      style={{ height: `${(month.value / MAX) * 70}%` }}
                    />
                    <span className="text-small text-muted">{month.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <figcaption className="mt-3 text-center text-small text-muted">
          Akademi yöneticisinin rapor ekranı · sayılar örnek veridir
        </figcaption>
      </figure>
    </section>
  )
}
