# İkon Listesi

> **Görev:** FE-11 · 3D ikon seti ve ikon bileşenleri (#11)
> Lisanslar: [lisanslar.md](lisanslar.md)

MENTRIA'da tüm ikonlar **çizgi ikon** (Lucide React). Tasarım dili gereği 3D illüstrasyon ve emoji kullanılmaz.

| Tür             | Nerede                                                                          | Teknik                                                   |
| --------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **İkon kutusu** | Dashboard kartları, boş durumlar, onboarding, landing, başarı ve hata ekranları | `<Icon3D />` · açık limon kutu içinde Lucide ikonu       |
| **Çizgi ikon**  | Menü, buton, form alanları, tablolar                                            | Lucide React · yalnızca kullanılan ikonlar import edilir |

## 1. İkon kutusu (`Icon3D`)

Bileşenin adı eski 3D ikon setinden kalmıştır; kullanımı aynı, görünümü tasarım diline göre değişti. Ayrı dosya inmez, ikonlar JS paketine girer.

### Kullanım

```jsx
import { Icon3D } from '../components/ui'

<Icon3D name="calendar" size={48} alt="" />                  // süs: alt boş
<Icon3D name="trophy" size={64} alt="Hedef tamamlandı" />    // anlam taşıyor: alt dolu
<Icon3D name="graduation-cap" size={20} alt="" />            // 28 px altı: kutusuz, yazı içi ikon
```

| Prop        | Zorunlu | Açıklama                                                                 |
| ----------- | ------- | ------------------------------------------------------------------------ |
| `name`      | ✔       | Aşağıdaki tablodaki adlardan biri                                        |
| `size`      | ✔       | Kutunun ekrandaki boyutu (px); ikon bunun yarısı. 28 px altında kutu yok |
| `alt`       | ✔       | Anlam taşıyorsa açıklama, süsse `""`                                     |
| `className` | –       | Ek Tailwind sınıfları                                                    |

Görünüm: `bg-brand-soft` kutu, `text-brand-ink` ikon, çizgi kalınlığı 1.75. Koyu temada kutu koyu yeşil, ikon limon olur. 56 px ve üstü kutular kart köşesinde (`rounded-card`), küçükler kontrol köşesinde (`rounded-input`). Eski `loading` prop'u kabul edilir, etkisi yoktur.

Geliştirme modunda yanlış ad, eksik `size` veya eksik `alt` konsolda uyarı verir.

### Önerilen boyutlar

| Yer                                       | Boyut     |
| ----------------------------------------- | --------- |
| Yazı içi, etiket                          | 16–24 px  |
| Dashboard / KPI kartı                     | 40–48 px  |
| Boş durum (EmptyState)                    | 64 px     |
| Onboarding, landing, başarı / hata ekranı | 64–128 px |

### Liste (30 ikon)

| Ad (`name`)        | Lucide ikonu    | Kullanım yeri                                                       | Görev               |
| ------------------ | --------------- | ------------------------------------------------------------------- | ------------------- |
| `alarm-clock`      | `AlarmClock`    | Görüşme hatırlatması, "dikkat gerektirenler" (14 gündür görüşmesiz) | FE-15, FE-28        |
| `bar-chart`        | `ChartColumn`   | Raporlama (landing özellik kartı), rapor verisi yok                 | FE-23, FE-25        |
| `bell`             | `Bell`          | Bildirim yok boş durumu                                             | FE-28               |
| `books`            | `BookOpen`      | Henüz hedef yok boş durumu                                          | FE-26               |
| `building`         | `Building2`     | Akademi (süper admin paneli, "Akademi" KPI)                         | FE-32               |
| `bullseye`         | `Target`        | Hedefler, "aktif hedefler" kartı                                    | FE-26, FE-31        |
| `calendar`         | `CalendarDays`  | Görüşme planlama, "bu ay görüşme" KPI, yaklaşan görüşme yok         | FE-15, FE-21, FE-24 |
| `chart-increasing` | `TrendingUp`    | İlerleme takibi, "hedef tamamlama" KPI                              | FE-15, FE-23        |
| `check-mark`       | `CircleCheck`   | Tamamlanan görüşme, başarılı işlem                                  | FE-24               |
| `compass`          | `Compass`       | 404 sayfası, "Mentor bul" yönlendirmesi                             | FE-29, FE-31        |
| `envelope`         | `Mail`          | Davetler, talep yok boş durumu                                      | FE-16, FE-17        |
| `gear`             | `Settings`      | Ayarlar                                                             | FE-29               |
| `graduation-cap`   | `GraduationCap` | Akademi / eğitim (landing)                                          | FE-23               |
| `handshake`        | `Handshake`     | Eşleşme (landing özellik kartı, eşleşme yok boş durumu)             | FE-20, FE-23        |
| `hourglass`        | `Hourglass`     | Beklemede (bekleyen talep / davet)                                  | FE-16, FE-17        |
| `laptop`           | `Laptop`        | Online görüşme, müsaitlik tanımlanmamış                             | FE-19               |
| `light-bulb`       | `Lightbulb`     | İlgi alanları (onboarding 2. adım)                                  | FE-33               |
| `locked`           | `Lock`          | 403 sayfası                                                         | FE-29               |
| `magnifying-glass` | `Search`        | Arama sonucu yok                                                    | FE-12, FE-16        |
| `memo`             | `NotebookPen`   | Görüşme notu yok                                                    | FE-24               |
| `mentee`           | `UserRound`     | "Aktif mentee" ve "eşleşmemiş mentee" KPI                           | FE-15               |
| `mentor`           | `UserStar`      | "Aktif mentor" KPI, mentorum kartı (eşleşme yoksa)                  | FE-15, FE-31        |
| `party-popper`     | `PartyPopper`   | Başarı ekranları (kayıt tamamlandı, onboarding bitti)               | FE-13, FE-33        |
| `rocket`           | `Rocket`        | Landing hero                                                        | FE-23               |
| `seedling`         | `Sprout`        | Başlangıç seviyesi, kariyer hedefi (onboarding 3. adım)             | FE-33               |
| `sparkles`         | `Sparkles`      | Özellikler, önerilen mentorlar                                      | FE-23, FE-33        |
| `speech-balloon`   | `MessageCircle` | Mentorluk talebi mesajı                                             | FE-14               |
| `star`             | `Star`          | Değerlendirme, "ortalama puan" KPI                                  | FE-22, FE-24        |
| `trophy`           | `Trophy`        | Hedef tamamlandı                                                    | FE-26               |
| `waving-hand`      | `Hand`          | Hoş geldin (onboarding 1. adım)                                     | FE-31, FE-33        |

### Yeni ikon eklemek

1. <https://lucide.dev/icons> üzerinden ikonu seç.
2. `src/components/ui/Icon3D.jsx` içinde import edip `ICONS` listesine `ad: İkon` olarak ekle.
3. Bu tabloya ve `/styleguide` sayfasındaki listeye ekle.

## 2. Çizgi ikonlar (Lucide React)

```jsx
import { Bell } from 'lucide-react'

function NotificationButton() {
  return <Bell size={20} aria-hidden="true" />
}
```

- Yalnızca kullanılan ikonlar adıyla import edilir; build'e sadece onlar girer.
- Yanında metin varsa `aria-hidden="true"`, tek başına buton ise butona `aria-label` / `sr-only` metin.
- İkon adları: <https://lucide.dev/icons>

### Şu an kullanılanlar

| Lucide ikonu                  | Nerede                                                                                                |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| `X`                           | `components/ui/icons.jsx` → `CloseIcon` (Modal, Toaster, SearchInput); mobil menü kapatma (AppLayout) |
| `ChevronDown`                 | `ChevronDownIcon` (Dropdown, Select); kullanıcı menüsü (AppLayout); tablo sıralama                    |
| `ChevronLeft`, `ChevronRight` | `ChevronLeftIcon`, `ChevronRightIcon` (Pagination)                                                    |
| `ChevronUp`, `ChevronsUpDown` | `SortIcon` (Table)                                                                                    |
| `Search`                      | `SearchIcon` (SearchInput)                                                                            |
| `Menu`                        | Mobil hamburger menü (AppLayout)                                                                      |
| `Bell`                        | Üst bardaki bildirim zili (AppLayout)                                                                 |
| `Sun`, `Moon`, `Monitor`      | Tema seçici: Açık / Koyu / Sistem (ThemeToggle)                                                       |

`components/ui/icons.jsx` eski adları (`CloseIcon`, `SearchIcon`…) korur; bu ikonları kullanan bileşenler değişmeden çalışır.
