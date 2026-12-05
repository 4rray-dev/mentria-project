# FE-30 · Kalite raporu: duyarlı tasarım, erişilebilirlik ve performans

Tarih: 05.12.2026 · Kapsam: FE-01 – FE-33 sonrası `dev` dalı

## 1. Ne kontrol edildi

| Alan                  | Nasıl                                                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ekran genişlikleri    | Tüm sayfalar · 4 rol + giriş yapmamış kullanıcı · **375 / 768 / 1280 px** · açık ve koyu tema → 222 ekran. Taşma ölçümü + ekran görüntüleriyle tek tek kontrol      |
| Renk kontrastı        | Aynı 222 ekranda görünen her metnin zeminine göre kontrastı hesaplandı (WCAG AA: normal metin 4.5:1, büyük metin 3:1); placeholder metinleri dahil                  |
| Form label, alt metin | Etiketsiz form alanı, `alt` özelliği olmayan görsel, adı olmayan buton / bağlantı, tekrar eden `id`, başlık sırası (h1 → h2 → h3)                                   |
| Klavye                | Her sayfada Tab ile gezinme (görünür odak çerçevesi, görünmeyen öğeye odak, "İçeriğe geç"); modal, kullanıcı menüsü, bildirim paneli, mobil menü, sekmeler, formlar |
| Koyu tema             | Yukarıdaki kontrolların hepsi koyu temada da                                                                                                                        |
| Yük (düşük donanım)   | Üretim build'i (`npm run build`), **4x CPU yavaşlatma + Slow 4G** (Chrome DevTools ön ayarı), boş önbellek, gzip'li sunucu. 10 sayfa, ilk açılış                    |
| Lighthouse            | Chrome DevTools · Navigation · Mobile · Performance, Accessibility, Best practices, SEO · 10 sayfa                                                                  |

Ölçülen 10 sayfa: `/`, `/login`, `/mentee`, `/mentee/mentors`, `/goals` (mentee), `/mentor`, `/sessions` (mentor), `/admin`, `/admin/reports` (akademi yöneticisi), `/superadmin` (süper admin).

## 2. Lighthouse sonuçları (mobil)

Sıra: Performance · Accessibility · Best practices · SEO

| Sayfa             | Önce                 | Sonra                    |
| ----------------- | -------------------- | ------------------------ |
| `/`               | 100 · 100 · 96 · 92  | 100 · 100 · 100 · 100    |
| `/login`          | –                    | 100 · 100 · 100 · 100    |
| `/mentee`         | 100 · 100 · 100 · 92 | 100 · 100 · 100 · 100    |
| `/mentee/mentors` | 100 · 100 · 100 · 91 | 100 · 100 · 100 · 100    |
| `/goals`          | 98 · 100 · 100 · 91  | 100 · 100 · 100 · 100    |
| `/mentor`         | 100 · 100 · 100 · 92 | 100 · 100 · 100 · 100    |
| `/sessions`       | 100 · 99 · 100 · 91  | 100 · 100 · 100 · 100    |
| `/admin`          | 100 · 100 · 100 · 92 | 100 · 100 · 100 · 100    |
| `/admin/reports`  | 99 · 100 · 100 · 92  | **95** · 100 · 100 · 100 |
| `/superadmin`     | 100 · 100 · 100 · 92 | 100 · 100 · 100 · 100    |

İlk turda ölçülen ama bu listede olmayan `/mentee/requests` ve `/mentor/requests` sayfalarında erişilebilirlik 98'di (başlık sırası); düzeltildi.

**`/admin/reports` neden 95:** Grafik kütüphanesi (Recharts) artık yalnızca bu sayfa açılınca iniyor (bkz. 4.1). Kütüphanenin çalışması sayfa göründükten sonraya kaldığı için Lighthouse'un "engelleme süresi" (TBT) ölçüsüne giriyor: 90–120 ms → 270 ms. Puan yeşil bölgede (90+). Karşılığında diğer tüm sayfalar ve her kullanıcı yaklaşık 135 KB daha az JavaScript indiriyor.

## 3. Düşük donanımlı telefon (4x CPU + Slow 4G, ilk açılış)

FCP: ekranda ilk içerik · LCP: en büyük içerik · KB: indirilen toplam (sıkıştırılmış)

| Sayfa             | FCP önce → sonra | LCP önce → sonra | KB önce → sonra |
| ----------------- | ---------------- | ---------------- | --------------- |
| `/`               | 3.4 → 3.0 sn     | 3.4 → 3.0 sn     | 428 → 293       |
| `/login`          | 3.3 → 2.5 sn     | 3.3 → 2.5 sn     | 415 → 280       |
| `/mentee`         | 3.3 → 2.5 sn     | 3.9 → 3.0 sn     | 424 → 289       |
| `/mentee/mentors` | 3.3 → 2.5 sn     | 3.3 → 2.5 sn     | 399 → 264       |
| `/goals`          | 3.3 → 2.4 sn     | 4.3 → 3.5 sn     | 399 → 264       |
| `/mentor`         | 3.3 → 2.4 sn     | 3.3 → 2.4 sn     | 427 → 292       |
| `/sessions`       | 3.2 → 2.5 sn     | 3.7 → 3.0 sn     | 409 → 275       |
| `/admin`          | 3.3 → 2.5 sn     | 3.3 → 2.5 sn     | 429 → 295       |
| `/admin/reports`  | 3.3 → 2.5 sn     | 3.3 → 4.2 sn     | 428 → 424       |
| `/superadmin`     | 3.2 → 2.4 sn     | 3.2 → 2.4 sn     | 412 → 278       |

`/admin/reports` adresi doğrudan açılınca grafik parçası ayrıca indiği için LCP uzar. Uygulama içinden geçişte bu bekleme olmaz: yönetici ve süper admin giriş yaptıktan sonra, tarayıcı boştayken Raporlar parçası arka planda önceden indirilir.

### 3.1 3D ikon ve font yükü

| Kaynak     | Sayfa başına        | Not                                                                                                                                       |
| ---------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| JavaScript | 300 KB → **165 KB** | Raporlar sayfasında 296 KB (grafik parçası dahil)                                                                                         |
| Font       | 80–91 KB            | Plus Jakarta Sans 4 kalınlık (400/500/700/800) × latin + latin-ext (Türkçe karakterler). Tarayıcı yalnızca sayfada kullanılanları indirir |
| 3D ikon    | 0–31 KB             | 60 dosya, toplam 180 KB. WebP, 1x/2x; yalnızca görünen ikonlar ve ekranın çözünürlüğüne uygun olanı iner (`loading="lazy"`)               |
| CSS        | 18 KB               | Tek dosya                                                                                                                                 |

Font için değişken font paketine (`@fontsource-variable/plus-jakarta-sans`) geçmek yaklaşık 20 KB kazandırır; yeni paket gerektirdiği için yapılmadı. İkonlar zaten küçük ve geç yüklendiği için değişiklik gerekmedi.

## 4. Bulunan sorunlar ve düzeltmeler

### 4.1 Performans

| Sorun                                                                                           | Düzeltme                                                                                                                               |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| JavaScript tek dosya (1,1 MB, gzip 306 KB); grafik kütüphanesi tanıtım sayfasında bile iniyordu | Raporlar ve stil rehberi ayrı parça (`React.lazy`). Raporlar parçası yetkili rollerde arka planda önceden iner. `src/routes/index.jsx` |
| (Denendi, geri alındı) Tüm uygulama sayfalarını ayrı parça yapmak                               | FCP daha iyi oldu ama ana sayfalarda LCP ~1 sn kötüleşti (sırayla inen parçalar). Yalnızca ağır sayfalar ayrıldı                       |

### 4.2 Erişilebilirlik

| Sorun                                                                                | Düzeltme                                                                  |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Bildirim rozeti koyu temada kontrast 2,77 (gereken 4,5)                              | Rozet yazısı tema rengine bağlandı (`text-page`) · `NotificationBell.jsx` |
| 404 sayfasındaki adres etiketi kontrast 4,01                                         | Yazı rengi `text-ink` · `NotFound.jsx`                                    |
| Başlık sırası atlıyordu (h1 → h3): boş durum kartı, görüşme kartı                    | `h2` yapıldı · `EmptyState.jsx`, `SessionCard.jsx`                        |
| Mobil menü açıkken Tab arkadaki sayfaya geçiyordu (`aria-modal` olmasına rağmen)     | Menü açıkken arka plan `inert` · `AppLayout.jsx`                          |
| Tanıtım, giriş, kayıt ve şifremi unuttum sayfalarında "İçeriğe geç" bağlantısı yoktu | Eklendi · `Landing.jsx`, `PublicLayout.jsx`                               |

### 4.3 Ekran genişlikleri

375 ve 1280 px'te sorun yok. 768 px'te sol menü açık olduğu için içerik alanı ~510 px kalıyor:

| Sorun (768 px)                                                 | Düzeltme                                                                   |
| -------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Raporlar özet kartları 4 sütuna sıkışıyor, etiketler kırılıyor | 4 sütun 1024 px'ten itibaren · `Reports.jsx`                               |
| Mentor Bul ve Kullanıcılar'da arama kutusu ~90 px'e düşüyor    | Filtreler 1024 px'ten itibaren yan yana · `MentorFilters.jsx`, `Users.jsx` |
| Mentor kartlarında ad kesiliyor ("Burak De…")                  | 768–1023 px'te tek sütun · `MentorList.jsx`                                |

### 4.4 Lighthouse'un diğer maddeleri

| Madde                                                  | Durum                                                                   |
| ------------------------------------------------------ | ----------------------------------------------------------------------- |
| `robots.txt` geçersiz (adres ana sayfayı döndürüyordu) | `public/robots.txt` eklendi; tüm sayfalar taranabilir                   |
| Tanıtım sayfasında ikonlar uzuyordu (64×92 px)         | İkon kartta üste hizalandı · `InfoSections.jsx`                         |
| Kaynak haritası (source map) yok                       | Bilerek eklenmedi: puanı etkilemiyor, yayında kaynak kodu açığa çıkarır |
| CSS sayfayı bekletiyor (~300 ms tahmini)               | Tek dosya, 18 KB; bölmenin kazancı yok                                  |

## 5. Sorunsuz çıkanlar

- 222 ekranın hiçbirinde yatay taşma yok (açık / koyu, 375 / 768 / 1280).
- Tüm form alanlarının etiketi, tüm görsellerin `alt` metni, tüm buton ve bağlantıların adı var; tekrar eden `id` yok.
- Tüm odaklanan öğelerde görünür odak çerçevesi var. Modal tarayıcının `<dialog>` öğesini kullanıyor; odak modalın içinde kalıyor, ESC kapatıp odağı açan düğmeye döndürüyor. Kullanıcı menüsü, bildirim paneli, sekmeler (ok tuşları) ve formlar klavyeyle çalışıyor.
- Tanıtım sayfasının üst barı: otomatik kontrast aracı yarı saydam zemini okuyamadığı için uyarı verdi; görüntüde koyu zemin üstünde açık renk yazı, yeterli kontrast.

## 6. Yeniden ölçmek için

1. `npm run build` → `npm run preview`
2. Chrome gizli pencere (eklentiler kapalı) → `http://localhost:4173`
3. DevTools → Lighthouse → Navigation · Mobile · 4 kategori · ⚙️ "Clear storage" kapalı (giriş gerektiren sayfalar için)
4. Düşük donanım: DevTools → Performance → CPU: 4x slowdown · Network: Slow 4G · "Disable cache" açık
