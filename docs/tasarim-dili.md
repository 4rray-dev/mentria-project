# Tasarım Dili

> **Görev:** FE-37 · Tasarım dili değiştirme (#73)
> Canlı örnekler: `/styleguide` · İkonlar: [ikon-listesi.md](ikon-listesi.md)

MENTRIA sakin ve net görünür: kırık beyaz zemin, siyah yazı, **tek parlak renk: limon**. Renk ve detay az sayıda ana yerde toplanır (ör. giriş ekranındaki koyu panel); menü, buton ve yazılar sade kalır. Yeni ekran yazarken bu sayfadaki kurallara uy; `npm run lint` bir kısmını otomatik kontrol eder (bkz. [Kontrol](#9-kontrol)).

## 1. Renkler

Renk kodu **yalnızca `src/index.css`** içinde yazılır. Bileşenlerde token sınıfları kullanılır; koyu tema bu sayede kendiliğinden çalışır.

| Sınıf                                           | Ne için                                                                |
| ----------------------------------------------- | ---------------------------------------------------------------------- |
| `bg-page`                                       | Sayfa zemini                                                           |
| `bg-surface`                                    | Kart, menü, form alanı                                                 |
| `bg-sand`                                       | Sakin ikincil zemin, üstüne gelme (hover)                              |
| `text-ink` · `text-muted`                       | Ana yazı · açıklama, tarih, meta                                       |
| `border-line` · `border-line-strong`            | Kart kenarı, ayırıcı · form alanı odak kenarı                          |
| `bg-brand` + `text-on-brand`                    | Limon: ekrandaki **tek** ana buton, seçili sekme, rozet                |
| `bg-brand-soft` + `text-brand-ink`              | Açık limon zemin + koyu limon ikon/yazı: ikon kutusu, aktif menü öğesi |
| `text-success` · `text-warning` · `text-danger` | Yalnızca anlam taşıyan durumlar, her zaman bir kelimeyle birlikte      |

- Limon açık zeminde **yazı ya da ince çizgi olarak kullanılmaz** (okunmaz). Limon tonlu yazı gerekiyorsa `text-brand-ink`.
- Yeni renk gerekirse `:root` **ve** `.dark` içine eklenir, sonra `@theme inline` ile sınıfa bağlanır.
- Gradyan, parıltı (glow), renkli gölge kullanılmaz. Tek istisna giriş ekranındaki marka paneli.

## 2. Yazı

- Font: **Figtree** (`@fontsource/figtree`, 400–800). Başka font eklenmez.
- Başlıklar: `text-h1`, `text-h2`, `text-h3` (kalınlık 600, hafif sıkı harf aralığı). Ekstra `font-bold` / `font-extrabold` eklenmez.
- Vurgu: `font-semibold`. `font-extrabold` yalnızca **MENTRIA yazısı** (logo) ve baş harf kutularında.
- Gövde `text-body`, küçük yazı `text-small`. Büyük harf + geniş aralıklı etiket yalnızca tanıtım sayfasındaki bölüm üstü etiketlerde.
- Sayılar tablo ve kartlarda `tabular-nums`. İtalik kullanılmaz.

## 3. Bileşenler

Yeni buton, kart ya da form alanı **yazılmaz**; `src/components/ui` içindekiler kullanılır.

| İhtiyaç            | Kullan                                                               |
| ------------------ | -------------------------------------------------------------------- |
| Buton              | `<Button variant="primary" / "secondary" / "ghost" / "danger">`      |
| Kart               | `<Card>` (ince kenar, gölge yok)                                     |
| Form alanı         | `<Input>`, `<Select>`, `<Textarea>`, `<DatePicker>`, `<SearchInput>` |
| Durum etiketi      | `<StatusTag status="…" />`                                           |
| Boş liste          | `<EmptyState icon={<Icon3D name="…" size={64} alt="" />} …/>`        |
| Onay / pencere     | `<ConfirmDialog>`, `<Modal>`                                         |
| Metin içi bağlantı | `className="link"`                                                   |
| Sınıf birleştirme  | `cn()` (`src/utils/cn.js`)                                           |

- Bir alanda **tek** `primary` buton; diğerleri `ghost` ya da `secondary`.
- Buton görünümlü bağlantı gerekiyorsa butonla aynı ölçüler: `h-11 rounded-full px-6 font-semibold`.
- Gölge yalnızca üstte açılan öğelerde (açılır menü, pencere, bildirim): `shadow-soft`.

## 4. İkonlar

- Yalnızca **Lucide** (`lucide-react`) çizgi ikonlar. Emoji, 3D görsel, stok illüstrasyon kullanılmaz.
- Yazı yanında 16–20 px, `aria-hidden="true"`; tek başına buton ise `aria-label` ya da `sr-only` metin.
- Kart, KPI ve boş durumda ikon kutusu: `<Icon3D name="calendar" size={40} alt="" />` (açık limon kutu + çizgi ikon).
- Renk yazıyla aynı (`text-muted`, `text-ink`) ya da kutu içinde `text-brand-ink`; ikonlara ayrı renk verilmez.

## 5. Köşe ve boşluk

- Kart `rounded-card`, form alanı ve küçük kutu `rounded-input`, buton/sekme/etiket `rounded-full`.
- Boşluklar Tailwind ölçeğinden (4'ün katları): `p-4`, `gap-3`, `space-y-6`… `mt-[13px]` gibi tek seferlik değer yazılmaz.

## 6. Hareket

- Üstüne gelme yalnızca renk/zemin değişimi: `transition-colors duration-150 ease-out`.
- `hover:scale`, zıplayan, sürekli dönen ya da yanıp sönen animasyon yok (yükleniyor göstergeleri hariç: `Skeleton`, `Loader`).

## 7. Metin

- Kullanıcıya "sen" diye hitap edilir; kısa, etken cümleler: "Mentorunla ilk görüşmeni planla."
- Butonlar fiille başlar: "Mentor bul", "Kaydet", "Tümünü gör".
- **Ünlem yok**, emoji yok, abartılı sıfat yok ("harika", "muhteşem"). Doğrulanamayan iddia ("%100 güvenli", "binlerce kullanıcı") yazılmaz.
- Başlık, etiket ve buton sonunda nokta yok; birden fazla cümleli açıklamalarda var.

## 8. Erişilebilirlik

- Tıklanan her öğede `focus-ring` (form alanlarında odak stili `controlBase`'te hazır).
- Görselin anlamı varsa `alt`, süsse `alt=""`. Yeni sekmede açılan bağlantıda `<span className="sr-only">(yeni sekmede açılır)</span>`.
- Her yeni ekran açık ve koyu temada, 375 px telefon genişliğinde kontrol edilir.

### Doğru / yanlış

```jsx
// ✗ Yanlış: renk kodu, kendi butonu, emoji, ünlem
<button className="bg-[#c6f432] font-extrabold shadow-lg">🚀 Başla!</button>

// ✓ Doğru: ortak bileşen, token, çizgi ikon, sakin metin
<Button>
  <Rocket size={18} aria-hidden="true" />
  Başla
</Button>
```

## 9. Kontrol

`npm run lint` iki şeyi çalıştırır: ESLint ve `npm run check:design` (`scripts/check-design.js`). Tasarım kontrolü `src/` altında şunları yakalar ve satır satır yazar:

| Kural     | Yakalar                                 | Serbest olduğu yer                                                |
| --------- | --------------------------------------- | ----------------------------------------------------------------- |
| Renk kodu | `#c6f432` gibi renk kodları             | `src/index.css`, `src/features/academies/` (akademi rengi hesabı) |
| Gradyan   | `bg-linear-*`, `linear-gradient(…)`     | `src/features/auth/AuthCard.jsx` (marka paneli)                   |
| Emoji     | Emoji olarak görünen karakterler        | –                                                                 |
| Ünlem     | Metin sonundaki ünlem (`'Kaydedildi!'`) | –                                                                 |

Yorum satırları kontrol edilmez. Geri kalan kurallar (bileşen kullanımı, kalınlık, boşluk) PR incelemesinde kontrol edilir; tasarım dosyalarındaki değişiklikler için tasarım sorumlusunun onayı gerekir (`.github/CODEOWNERS`).
