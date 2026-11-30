import { useState } from 'react'
import logo from '../assets/logo.svg'
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  DatePicker,
  Input,
  Radio,
  Select,
  StatusTag,
  Textarea,
} from '../components/ui'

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

const expertiseOptions = [
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'mobil', label: 'Mobil' },
  { value: 'veri', label: 'Veri Bilimi' },
]

function ComponentShowcase() {
  const [saving, setSaving] = useState(false)

  const fakeSave = () => {
    setSaving(true)
    setTimeout(() => setSaving(false), 1500)
  }

  return (
    <div className="space-y-8">
      <Card className="space-y-5">
        <h3 className="text-h3">Button</h3>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Birincil</Button>
          <Button variant="secondary">İkincil</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Sil</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Küçük</Button>
          <Button size="md">Orta</Button>
          <Button size="lg">Büyük</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button loading={saving} onClick={fakeSave}>
            {saving ? 'Kaydediliyor' : 'Kaydet (yükleniyor örneği)'}
          </Button>
          <Button disabled>Pasif</Button>
          <Button variant="secondary" disabled>
            Pasif ikincil
          </Button>
        </div>
      </Card>

      <Card className="space-y-5">
        <h3 className="text-h3">Form alanları</h3>
        <div className="grid gap-5 md:grid-cols-2">
          <Input label="Ad Soyad" placeholder="Ayşe Yılmaz" required />
          <Input
            label="E-posta"
            type="email"
            defaultValue="ayse@ornek"
            error="Geçerli bir e-posta adresi girin."
          />
          <Select
            label="Uzmanlık alanı"
            placeholder="Seçiniz"
            defaultValue=""
            options={expertiseOptions}
            hint="Mentor listesini bu alana göre filtreleyebilirsin."
          />
          <DatePicker label="Hedef tarihi" min="2026-12-01" />
          <Input label="Pasif alan" defaultValue="Değiştirilemez" disabled />
          <Input label="Küçük alan" size="sm" placeholder="size=sm" />
        </div>
        <Textarea
          label="Mentora mesajın"
          placeholder="Kendini ve hedefini kısaca anlat"
          hint="En az 50 karakter"
        />
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-3">
            <Checkbox label="E-posta bildirimlerini aç" defaultChecked />
            <Checkbox
              label="Kullanım koşullarını kabul ediyorum"
              error="Devam etmek için onaylamalısın."
            />
            <Checkbox label="Pasif seçenek" disabled />
          </div>
          <fieldset className="space-y-3">
            <legend className="mb-2 text-small text-ink">Seviyen</legend>
            <Radio name="level" value="baslangic" label="Başlangıç" defaultChecked />
            <Radio name="level" value="orta" label="Orta" />
            <Radio name="level" value="ileri" label="İleri" />
          </fieldset>
        </div>
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="space-y-5">
          <h3 className="text-h3">Avatar</h3>
          <div className="flex items-center gap-4">
            <Avatar name="Ayşe Yılmaz" size="sm" />
            <Avatar name="Mehmet Kara" size="md" />
            <Avatar name="ilker can" size="lg" />
            <Avatar name="Resmi açılmayan kullanıcı" src="/yok.png" size="lg" />
            <Avatar name="MENTRIA" src={logo} size="lg" />
          </div>
          <p className="text-small text-muted">
            Resim yoksa ya da açılamazsa baş harfler gösterilir.
          </p>
        </Card>

        <Card className="space-y-5">
          <h3 className="text-h3">StatusTag</h3>
          <div className="flex flex-wrap gap-2">
            <StatusTag status="pending" />
            <StatusTag status="accepted" />
            <StatusTag status="rejected" />
            <StatusTag status="scheduled" />
            <StatusTag status="completed" />
            <StatusTag status="cancelled" />
            <StatusTag label="Gecikti" tone="danger" />
          </div>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name="Mehmet Kara" />
          <div>
            <p className="font-bold">Mehmet Kara</p>
            <p className="text-small text-muted">Senior Frontend Developer</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusTag status="accepted" />
          <Button size="sm" variant="secondary">
            Profili gör
          </Button>
        </div>
      </Card>
    </div>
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

      <Section title="Bileşenler">
        <ComponentShowcase />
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
