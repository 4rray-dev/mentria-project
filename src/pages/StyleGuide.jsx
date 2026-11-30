import { useState } from 'react'
import logo from '../assets/logo.svg'

const colors = [
  { name: 'brand', className: 'bg-brand', note: 'Ana vurgu. Üzerine her zaman siyah yazı.' },
  { name: 'on-brand', className: 'bg-on-brand', note: 'Sarı zemin üzerindeki yazı' },
  { name: 'ink', className: 'bg-ink', note: 'Ana metin' },
  { name: 'muted', className: 'bg-muted', note: 'İkincil metin' },
  { name: 'page', className: 'bg-page', note: 'Sayfa arka planı' },
  { name: 'surface', className: 'bg-surface', note: 'Kart, modal, sidebar' },
  { name: 'line', className: 'bg-line', note: 'Kenarlık ve ayraç' },
  { name: 'success', className: 'bg-success', note: 'Tamamlandı, onaylandı' },
  { name: 'warning', className: 'bg-warning', note: 'Beklemede, yaklaşan tarih' },
  { name: 'danger', className: 'bg-danger', note: 'Hata, reddedildi, gecikmiş' },
]

const typography = [
  { className: 'text-h1', label: 'H1 · 32px / 800', sample: 'Mentorunla tanış' },
  { className: 'text-h2', label: 'H2 · 24px / 700', sample: 'Yaklaşan görüşmeler' },
  { className: 'text-h3', label: 'H3 · 18px / 700', sample: 'Hedef: React portfolyosu' },
  { className: 'text-body', label: 'Gövde · 15px / 400', sample: 'Bu hafta iki adımı tamamladın.' },
  { className: 'text-small', label: 'Küçük · 13px / 500', sample: 'Son güncelleme: 2 saat önce' },
]

function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="text-h2">{title}</h2>
      {children}
    </section>
  )
}

function StyleGuide() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggleTheme = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    setDark(next)
  }

  return (
    <main className="mx-auto max-w-5xl space-y-12 p-6 md:p-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={logo} alt="" width="48" height="48" />
          <div>
            <h1 className="text-h1">Stil Rehberi</h1>
            <p className="text-muted">MENTRIA tasarım tokenları</p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-full bg-ink px-5 py-2.5 text-small text-page"
        >
          {dark ? 'Açık temaya geç' : 'Koyu temaya geç'}
        </button>
      </header>

      <Section title="Renkler">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {colors.map((c) => (
            <div key={c.name} className="space-y-2">
              <div className={`h-20 rounded-input border border-line ${c.className}`} />
              <p className="text-small text-ink">{c.name}</p>
              <p className="text-small text-muted">{c.note}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tipografi">
        <div className="space-y-4 rounded-card border border-line bg-surface p-6 shadow-soft dark:shadow-none">
          {typography.map((t) => (
            <div key={t.className} className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
              <span className="w-44 text-small text-muted">{t.label}</span>
              <span className={t.className}>{t.sample}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Link ve vurgu">
        <div className="space-y-3 rounded-card border border-line bg-surface p-6 shadow-soft dark:shadow-none">
          <p>
            Bu bir{' '}
            <a href="#link" className="link">
              örnek link
            </a>
            . Üzerine gelince arka planı sarıya döner.
          </p>
          <p>
            Önemli bilgileri <span className="highlight">fosforlu kalem</span> ile vurgula.
          </p>
          <p className="text-small text-muted">
            Kural: Açık temada neon sarı hiçbir zaman beyaz zemin üzerinde yazı rengi olarak
            kullanılmaz.
          </p>
        </div>
      </Section>

      <Section title="Şekil ve gölge">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-24 w-40 items-center justify-center rounded-card border border-line bg-surface text-small shadow-soft dark:shadow-none">
            Kart · 20px
          </div>
          <div className="flex h-12 w-40 items-center justify-center rounded-input border border-line bg-surface text-small">
            Input · 14px
          </div>
          <div className="rounded-full bg-brand px-6 py-3 text-small text-on-brand">
            Buton · pill
          </div>
          <div className="rounded-full bg-ink px-6 py-3 text-small text-page">İkincil · pill</div>
        </div>
      </Section>
    </main>
  )
}

export default StyleGuide
