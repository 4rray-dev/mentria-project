# İkon Listesi

> **Görev:** FE-11 · 3D ikon seti ve ikon bileşenleri (#11)
> Lisanslar: [lisanslar.md](lisanslar.md)

MENTRIA'da iki tür ikon var:

| Tür            | Nerede                                                                          | Teknik                                                   |
| -------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **3D ikon**    | Dashboard kartları, boş durumlar, onboarding, landing, başarı ve hata ekranları | `<Icon3D />` · Microsoft Fluent Emoji 3D · WebP          |
| **Çizgi ikon** | Menü, buton, form alanları, tablolar                                            | Lucide React · yalnızca kullanılan ikonlar import edilir |

Gerçek zamanlı 3D (Three.js, Spline, ağır Lottie) kullanılmaz.

## 1. 3D ikonlar

### Kullanım

```jsx
import { Icon3D } from '../components/ui'

<Icon3D name="rocket" size={48} alt="" />                       // süs: alt boş
<Icon3D name="trophy" size={64} alt="Hedef tamamlandı" />       // anlam taşıyor: alt dolu
<Icon3D name="rocket" size={96} alt="" loading="eager" />       // ilk ekranda görünen büyük ikon
```

| Prop        | Zorunlu | Açıklama                                                                                                    |
| ----------- | ------- | ----------------------------------------------------------------------------------------------------------- |
| `name`      | ✔       | Aşağıdaki tablodaki adlardan biri                                                                           |
| `size`      | ✔       | Ekrandaki boyut (px). Genişlik ve yükseklik baştan bilindiği için görsel yüklenirken sayfa kaymaz (CLS ≈ 0) |
| `alt`       | ✔       | Anlam taşıyorsa açıklama, süsse `""`                                                                        |
| `loading`   | –       | Varsayılan `lazy`. İlk ekranda görünen büyük ikonlarda `eager`                                              |
| `className` | –       | Ek Tailwind sınıfları                                                                                       |

Geliştirme modunda yanlış ad, eksik `size` veya eksik `alt` konsolda uyarı verir.

### Önerilen boyutlar

| Yer                                       | Boyut     |
| ----------------------------------------- | --------- |
| Dashboard / KPI kartı                     | 40–48 px  |
| Boş durum (EmptyState)                    | 64–96 px  |
| Onboarding, landing, başarı / hata ekranı | 96–128 px |

Her ikonun iki dosyası var: `ad.webp` (64 px) ve `ad@2x.webp` (128 px). Tarayıcı, ikonun ekrandaki boyutuna ve ekran yoğunluğuna göre uygun dosyayı kendisi seçer (`srcSet` + `sizes`). 64 px'e kadar her ekranda keskin görünür.

### Boyut bütçesi

| Ölçüt                      | Hedef    | Gerçekleşen     |
| -------------------------- | -------- | --------------- |
| Tek dosya                  | ≤ 15 KB  | en büyük 7.3 KB |
| Toplam (30 ikon × 2 boyut) | ≤ 400 KB | 176.1 KB        |

Dosyalar JS paketine gömülmez (`?no-inline`); her ikon yalnızca ekranda gösterildiğinde iner.

### Liste (30 ikon)

| Önizleme                                                                                 | Ad (`name`)        | Fluent kaynak adı            | Kullanım yeri                                                       | Görev               | KB (1x / 2x) |
| ---------------------------------------------------------------------------------------- | ------------------ | ---------------------------- | ------------------------------------------------------------------- | ------------------- | ------------ |
| <img src="../src/assets/icons3d/alarm-clock@2x.webp" width="40" height="40" alt="">      | `alarm-clock`      | Alarm clock                  | Görüşme hatırlatması, "dikkat gerektirenler" (14 gündür görüşmesiz) | FE-15, FE-28        | 2.7 / 5.3    |
| <img src="../src/assets/icons3d/bar-chart@2x.webp" width="40" height="40" alt="">        | `bar-chart`        | Bar chart                    | Raporlama (landing özellik kartı), rapor verisi yok                 | FE-23, FE-25        | 1.4 / 2.9    |
| <img src="../src/assets/icons3d/bell@2x.webp" width="40" height="40" alt="">             | `bell`             | Bell                         | Bildirim yok boş durumu                                             | FE-28               | 1.8 / 3.2    |
| <img src="../src/assets/icons3d/books@2x.webp" width="40" height="40" alt="">            | `books`            | Books                        | Henüz hedef yok boş durumu                                          | FE-26               | 1.5 / 2.2    |
| <img src="../src/assets/icons3d/building@2x.webp" width="40" height="40" alt="">         | `building`         | Classical building           | Akademi (süper admin paneli, "Akademi" KPI)                         | FE-32               | 1.7 / 2.8    |
| <img src="../src/assets/icons3d/bullseye@2x.webp" width="40" height="40" alt="">         | `bullseye`         | Bullseye                     | Hedefler, "aktif hedefler" kartı                                    | FE-26, FE-31        | 2.6 / 5.1    |
| <img src="../src/assets/icons3d/calendar@2x.webp" width="40" height="40" alt="">         | `calendar`         | Calendar                     | Görüşme planlama, "bu ay görüşme" KPI, yaklaşan görüşme yok         | FE-15, FE-21, FE-24 | 1.5 / 2.8    |
| <img src="../src/assets/icons3d/chart-increasing@2x.webp" width="40" height="40" alt=""> | `chart-increasing` | Chart increasing             | İlerleme takibi, "hedef tamamlama" KPI                              | FE-15, FE-23        | 1.6 / 3.4    |
| <img src="../src/assets/icons3d/check-mark@2x.webp" width="40" height="40" alt="">       | `check-mark`       | Check mark button            | Tamamlanan görüşme, başarılı işlem                                  | FE-24               | 1.4 / 2.3    |
| <img src="../src/assets/icons3d/compass@2x.webp" width="40" height="40" alt="">          | `compass`          | Compass                      | 404 sayfası, "Mentor bul" yönlendirmesi                             | FE-29, FE-31        | 2.6 / 5.4    |
| <img src="../src/assets/icons3d/envelope@2x.webp" width="40" height="40" alt="">         | `envelope`         | Incoming envelope            | Davetler, talep yok boş durumu                                      | FE-16, FE-17        | 1.5 / 2.7    |
| <img src="../src/assets/icons3d/gear@2x.webp" width="40" height="40" alt="">             | `gear`             | Gear                         | Ayarlar                                                             | FE-29               | 2.3 / 4.9    |
| <img src="../src/assets/icons3d/graduation-cap@2x.webp" width="40" height="40" alt="">   | `graduation-cap`   | Graduation cap               | Akademi / eğitim (landing)                                          | FE-23               | 1.9 / 3.5    |
| <img src="../src/assets/icons3d/handshake@2x.webp" width="40" height="40" alt="">        | `handshake`        | Handshake                    | Eşleşme (landing özellik kartı, eşleşme yok boş durumu)             | FE-20, FE-23        | 2.1 / 3.9    |
| <img src="../src/assets/icons3d/hourglass@2x.webp" width="40" height="40" alt="">        | `hourglass`        | Hourglass not done           | Beklemede (bekleyen talep / davet)                                  | FE-16, FE-17        | 1.9 / 3.7    |
| <img src="../src/assets/icons3d/laptop@2x.webp" width="40" height="40" alt="">           | `laptop`           | Laptop                       | Online görüşme, müsaitlik tanımlanmamış                             | FE-19               | 1.4 / 2.4    |
| <img src="../src/assets/icons3d/light-bulb@2x.webp" width="40" height="40" alt="">       | `light-bulb`       | Light bulb                   | İlgi alanları (onboarding 2. adım)                                  | FE-33               | 1.8 / 3.6    |
| <img src="../src/assets/icons3d/locked@2x.webp" width="40" height="40" alt="">           | `locked`           | Locked                       | 403 sayfası                                                         | FE-29               | 1.8 / 3.1    |
| <img src="../src/assets/icons3d/magnifying-glass@2x.webp" width="40" height="40" alt=""> | `magnifying-glass` | Magnifying glass tilted left | Arama sonucu yok                                                    | FE-12, FE-16        | 1.9 / 4.1    |
| <img src="../src/assets/icons3d/memo@2x.webp" width="40" height="40" alt="">             | `memo`             | Memo                         | Görüşme notu yok                                                    | FE-24               | 1.5 / 2.7    |
| <img src="../src/assets/icons3d/mentee@2x.webp" width="40" height="40" alt="">           | `mentee`           | Student                      | "Aktif mentee" ve "eşleşmemiş mentee" KPI                           | FE-15               | 2.2 / 4.5    |
| <img src="../src/assets/icons3d/mentor@2x.webp" width="40" height="40" alt="">           | `mentor`           | Teacher                      | "Aktif mentor" KPI, mentorum kartı (eşleşme yoksa)                  | FE-15, FE-31        | 2.3 / 4.1    |
| <img src="../src/assets/icons3d/party-popper@2x.webp" width="40" height="40" alt="">     | `party-popper`     | Party popper                 | Başarı ekranları (kayıt tamamlandı, onboarding bitti)               | FE-13, FE-33        | 3.4 / 7.3    |
| <img src="../src/assets/icons3d/rocket@2x.webp" width="40" height="40" alt="">           | `rocket`           | Rocket                       | Landing hero, onboarding son adım                                   | FE-23, FE-33        | 2.4 / 4.5    |
| <img src="../src/assets/icons3d/seedling@2x.webp" width="40" height="40" alt="">         | `seedling`         | Seedling                     | Başlangıç seviyesi, kariyer hedefi (onboarding 3. adım)             | FE-33               | 2.2 / 3.7    |
| <img src="../src/assets/icons3d/sparkles@2x.webp" width="40" height="40" alt="">         | `sparkles`         | Sparkles                     | Özellikler, önerilen mentorlar                                      | FE-23, FE-33        | 2.5 / 5.0    |
| <img src="../src/assets/icons3d/speech-balloon@2x.webp" width="40" height="40" alt="">   | `speech-balloon`   | Speech balloon               | Mentorluk talebi mesajı                                             | FE-14               | 1.5 / 2.9    |
| <img src="../src/assets/icons3d/star@2x.webp" width="40" height="40" alt="">             | `star`             | Star                         | Değerlendirme, "ortalama puan" KPI                                  | FE-22, FE-24        | 2.0 / 3.8    |
| <img src="../src/assets/icons3d/trophy@2x.webp" width="40" height="40" alt="">           | `trophy`           | Trophy                       | Hedef tamamlandı                                                    | FE-26               | 2.4 / 4.4    |
| <img src="../src/assets/icons3d/waving-hand@2x.webp" width="40" height="40" alt="">      | `waving-hand`      | Waving hand                  | Hoş geldin (onboarding 1. adım, dashboard selamlama)                | FE-31, FE-33        | 2.6 / 5.4    |

Tüm ikonlar şeffaf arka planlı. Açık ve koyu temada kontrol edildi; koyu silüet ikonlar (Busts in silhouette) koyu temada seçilmediği için yerlerine `mentor` (Teacher) ve `mentee` (Student) kullanıldı.

### Yeni ikon eklemek

1. [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) reposundan ikonun `3D/*.png` dosyasını al (insan figürlerinde `Default` klasörü).
2. 64 px ve 128 px WebP'ye dönüştür (kalite ~88–90, şeffaflık korunarak), her dosya ≤ 15 KB olsun.
3. `src/assets/icons3d/ad.webp` ve `ad@2x.webp` olarak kaydet. `Icon3D` yeni dosyayı otomatik tanır.
4. Bu tabloya ve `/styleguide` sayfasındaki listeye ekle.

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
