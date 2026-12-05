import { useState } from 'react'
import logo from '../assets/logo.svg'
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  DatePicker,
  Dropdown,
  EmptyState,
  Icon3D,
  Input,
  PasswordInput,
  Loader,
  Modal,
  Pagination,
  ProgressBar,
  Radio,
  SearchInput,
  Select,
  Skeleton,
  StatusTag,
  Table,
  Tabs,
  Textarea,
  ThemeToggle,
} from '../components/ui'
import { useDataTable } from '../hooks/useDataTable.js'
import { toast } from '../hooks/useToast.js'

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
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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
          <PasswordInput
            label="Şifre"
            hint="Göz butonuyla gösterilir / gizlenir"
            defaultValue="mentria123"
            autoComplete="off"
          />
        </div>
        <Textarea
          label="Mentora mesajın"
          placeholder="Kendini ve hedefini kısaca anlat"
          hint="En az 50 karakter"
        />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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

/* ---------- Bileşenler II örnek verisi ---------- */

const demoMentors = [
  ['Elif Şahin', 'Frontend', 3, '2026-08-12'],
  ['Burak Aydın', 'Backend', 2, '2026-08-20'],
  ['Zeynep Kaya', 'Mobil', 4, '2026-09-01'],
  ['Mert Öztürk', 'Veri Bilimi', 1, '2026-09-03'],
  ['Selin Çelik', 'Frontend', 5, '2026-09-10'],
  ['Can Yıldız', 'DevOps', 0, '2026-09-15'],
  ['İrem Demir', 'UI/UX', 2, '2026-09-21'],
  ['Ozan Arslan', 'Backend', 3, '2026-10-02'],
  ['Deniz Koç', 'Frontend', 1, '2026-10-05'],
  ['Ece Şimşek', 'Veri Bilimi', 4, '2026-10-11'],
  ['Kaan Polat', 'Mobil', 2, '2026-10-18'],
  ['Ayça Erdem', 'UI/UX', 3, '2026-10-22'],
  ['Umut Güneş', 'DevOps', 1, '2026-10-30'],
  ['Gizem Aksoy', 'Frontend', 0, '2026-11-04'],
  ['Barış Uçar', 'Backend', 2, '2026-11-09'],
  ['Ş. Nur Tekin', 'Mobil', 3, '2026-11-12'],
  ['Hakan Kurt', 'Veri Bilimi', 5, '2026-11-15'],
  ['Melis Bulut', 'UI/UX', 1, '2026-11-18'],
  ['Onur Yalçın', 'Frontend', 2, '2026-11-20'],
  ['Pelin Acar', 'Backend', 4, '2026-11-22'],
  ['Emre Doğan', 'DevOps', 2, '2026-11-25'],
  ['Cemre Özkan', 'Mobil', 0, '2026-11-27'],
  ['Tolga Aslan', 'Frontend', 3, '2026-11-29'],
].map(([name, expertise, mentees, joined], index) => ({
  id: `demo-${index + 1}`,
  name,
  expertise,
  mentees,
  joined,
}))

const mentorColumns = [
  {
    key: 'name',
    header: 'Mentor',
    sortable: true,
    render: (row) => (
      <span className="flex items-center gap-3">
        <Avatar name={row.name} size="sm" />
        <span className="font-bold">{row.name}</span>
      </span>
    ),
  },
  { key: 'expertise', header: 'Uzmanlık', sortable: true },
  { key: 'mentees', header: 'Mentee', sortable: true, align: 'right' },
  {
    key: 'joined',
    header: 'Katılım',
    sortable: true,
    render: (row) => new Date(row.joined).toLocaleDateString('tr-TR'),
  },
  {
    key: 'actions',
    header: <span className="sr-only">İşlemler</span>,
    align: 'right',
    render: (row) => (
      <Dropdown
        label={`${row.name} için işlemler`}
        trigger={<span aria-hidden="true">•••</span>}
        items={[
          { label: 'Profili gör', onSelect: () => toast.info(`${row.name} profili açılacak`) },
          {
            label: 'Kaldır',
            danger: true,
            onSelect: () => toast.warning(`${row.name} kaldırıldı`),
          },
        ]}
      />
    ),
  },
]

function SearchEmptyIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className="text-muted">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function ComponentShowcase2() {
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [query, setQuery] = useState('')

  const search = query.trim().toLocaleLowerCase('tr-TR')
  const filteredMentors = demoMentors.filter(
    (mentor) =>
      mentor.name.toLocaleLowerCase('tr-TR').includes(search) ||
      mentor.expertise.toLocaleLowerCase('tr-TR').includes(search),
  )
  const table = useDataTable({
    rows: filteredMentors,
    columns: mentorColumns,
    pageSize: 5,
    initialSort: { key: 'name', direction: 'asc' },
  })

  // Arama değişince 1. sayfaya dön
  const updateQuery = (text) => {
    setQuery(text)
    table.setPage(1)
  }

  const handleDelete = () => {
    setDeleting(true)
    setTimeout(() => {
      setDeleting(false)
      setConfirmOpen(false)
      toast.success('Talep reddedildi.')
    }, 1200)
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card className="space-y-4">
          <h3 className="text-h3">Modal ve onay penceresi</h3>
          <p className="text-small text-muted">ESC, dışarı tıklama veya × ile kapanır.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setModalOpen(true)}>Modal aç</Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Talebi reddet
            </Button>
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-h3">Toast</h3>
          <p className="text-small text-muted">
            Her yerden tek satır: <code>toast.success(&apos;Kaydedildi&apos;)</code>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => toast.success('Profil kaydedildi.')}>
              Başarılı
            </Button>
            <Button size="sm" variant="danger" onClick={() => toast.error('Bağlantı kurulamadı.')}>
              Hata
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => toast.warning('Görüşmene 1 saat kaldı.', { title: 'Hatırlatma' })}
            >
              Uyarı
            </Button>
            <Button size="sm" variant="ghost" onClick={() => toast('Yeni bir mesajın var.')}>
              Bilgi
            </Button>
          </div>
        </Card>
      </div>

      <Card className="space-y-4">
        <h3 className="text-h3">Tabs</h3>
        <Tabs
          label="Görüşmeler"
          items={[
            {
              value: 'upcoming',
              label: 'Yaklaşan',
              count: 2,
              content: <p>Salı 19:00 · Elif Şahin ile “Portfolyo incelemesi”</p>,
            },
            { value: 'past', label: 'Geçmiş', count: 8, content: <p>8 tamamlanmış görüşme.</p> },
            {
              value: 'cancelled',
              label: 'İptal',
              content: (
                <EmptyState
                  title="İptal edilen görüşme yok"
                  description="İptal ettiğin görüşmeler burada listelenir."
                />
              ),
            },
          ]}
        />
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-h3">Tablo, arama ve sayfalama</h3>
          <SearchInput
            value={query}
            onValueChange={updateQuery}
            placeholder="İsim veya uzmanlık ara"
            label="Mentor ara"
            className="w-full sm:w-72"
          />
        </div>
        <Table
          caption="Mentor listesi"
          columns={mentorColumns}
          rows={table.rows}
          sort={table.sort}
          onSortChange={table.setSort}
          emptyState={
            <EmptyState
              icon={<SearchEmptyIcon />}
              title="Sonuç bulunamadı"
              description={`“${query}” ile eşleşen mentor yok.`}
              action={
                <Button variant="ghost" onClick={() => updateQuery('')}>
                  Aramayı temizle
                </Button>
              }
            />
          }
        />
        <Pagination
          page={table.page}
          pageCount={table.pageCount}
          onPageChange={table.setPage}
          totalItems={table.totalItems}
          pageSize={table.pageSize}
        />
      </Card>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Card className="space-y-4">
          <h3 className="text-h3">Dropdown</h3>
          <Dropdown
            label="İşlemler"
            align="start"
            items={[
              { label: 'Düzenle', onSelect: () => toast.info('Düzenle seçildi') },
              { label: 'Kopyala', onSelect: () => toast.info('Kopyala seçildi') },
              { label: 'Arşivle', disabled: true },
              { label: 'Sil', danger: true, onSelect: () => toast.warning('Sil seçildi') },
            ]}
          />
        </Card>

        <Card className="space-y-4">
          <h3 className="text-h3">Yükleniyor</h3>
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Loader size="sm" />
            <Loader />
            <Loader size="lg" />
            <Loader showLabel />
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-h3">ProgressBar</h3>
          <ProgressBar label="React portfolyosu" value={3} max={5} />
          <ProgressBar label="İngilizce mülakat" value={100} tone="success" />
          <ProgressBar label="Gecikmiş adımlar" value={2} max={5} tone="danger" size="sm" />
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Hedef ekle"
        description="Mentee ile birlikte yeni bir hedef belirle."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Vazgeç
            </Button>
            <Button
              onClick={() => {
                setModalOpen(false)
                toast.success('Hedef eklendi.')
              }}
            >
              Kaydet
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Hedef başlığı" placeholder="React ile portfolyo sitesi" />
          <DatePicker label="Hedef tarihi" />
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Talebi reddet?"
        description="Mentee'ye bildirim gidecek. Bu işlem geri alınamaz."
        confirmLabel="Reddet"
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
        loading={deleting}
      />
    </div>
  )
}

// 3D ikon adları (FE-11) · ayrıntılar: docs/ikon-listesi.md
const icon3dNames = [
  'alarm-clock',
  'bar-chart',
  'bell',
  'books',
  'building',
  'bullseye',
  'calendar',
  'chart-increasing',
  'check-mark',
  'compass',
  'envelope',
  'gear',
  'graduation-cap',
  'handshake',
  'hourglass',
  'laptop',
  'light-bulb',
  'locked',
  'magnifying-glass',
  'memo',
  'mentee',
  'mentor',
  'party-popper',
  'rocket',
  'seedling',
  'sparkles',
  'speech-balloon',
  'star',
  'trophy',
  'waving-hand',
]

function IconShowcase() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">
        {icon3dNames.map((name) => (
          <div
            key={name}
            className="flex flex-col items-center gap-2 rounded-card border border-line bg-surface p-4"
          >
            <Icon3D name={name} size={48} alt="" />
            <code className="text-small text-muted">{name}</code>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-6">
        {[32, 48, 64, 96].map((size) => (
          <div key={size} className="flex flex-col items-center gap-2">
            <Icon3D name="rocket" size={size} alt="" />
            <span className="text-small text-muted">{size}px</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function StyleGuide() {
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
        <ThemeToggle showLabels />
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

      <Section title="Bileşenler II">
        <ComponentShowcase2 />
      </Section>

      <Section title="3D ikonlar">
        <IconShowcase />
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
