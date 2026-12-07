# MENTRIA · Yapay zekâ araçları için proje kuralları

Bu dosya kod yazan yapay zekâ araçları (Claude Code, Cursor, GitHub Copilot, Codex…) içindir.
Kod üretmeden önce bu kurallara ve `docs/tasarim-dili.md` dosyasına uy.

## Teknoloji

- React 19 + Vite, **JavaScript** (`.jsx` / `.js`). TypeScript'e geçme.
- Stil: Tailwind CSS 4 sınıfları ve `src/index.css`. CSS-in-JS, styled-components, yeni UI kütüphanesi ekleme.
- İkon: yalnızca `lucide-react`. Font: Figtree (`@fontsource/figtree`).
- Yeni paket kurma; gerekiyorsa önce sor.
- Prettier: noktalı virgül yok, tek tırnak, satır en fazla 100 karakter. Bitince `npm run format` ve `npm run lint`.

## Proje düzeni

- Ortak arayüz bileşenleri `src/components/ui` (Button, Card, Input, Select, Modal, StatusTag, EmptyState, Icon3D…). **Yeni buton, kart ya da form alanı yazma**; bunları kullan.
- Veri `src/services` üzerinden (Supabase; tablolar ve RLS kuralları `supabase/schema.sql`). Sayfadan doğrudan `localStorage` kullanma; gerekiyorsa `src/utils/storage.js` (`readJSON` / `writeJSON`).
- Sınıf birleştirme `cn()` (`src/utils/cn.js`), yönlendirme `react-router-dom`.
- Bileşen ve değişken adları İngilizce, yorumlar ve arayüz metni Türkçe.
- Var olan kod yapısını bozma; yalnızca görevin istediğini değiştir.

## Tasarım kuralları (özet · ayrıntı: docs/tasarim-dili.md)

- **Renk kodu yazma.** Token sınıfları: `bg-page`, `bg-surface`, `bg-sand`, `text-ink`, `text-muted`, `border-line`, `bg-brand` + `text-on-brand`, `bg-brand-soft` + `text-brand-ink`. Renk yalnızca `src/index.css`'te, açık ve koyu tema için birlikte.
- **Tek parlak renk limon** (`bg-brand`); bir alanda tek ana (`primary`) buton.
- Başlıklar `text-h1` / `text-h2` / `text-h3`; ekstra `font-bold` / `font-extrabold` ekleme. Vurgu `font-semibold`.
- Kartta gölge yok, ince kenar var (`<Card>`). Gölge yalnızca açılır menü, pencere ve bildirimde.
- **Yasak:** emoji, 3D görsel, gradyan, parıltı (glow), renkli gölge, `hover:scale`, sürekli animasyon, arayüz metninde ünlem, doğrulanamayan iddia.
- İkon kutusu gerekirse `<Icon3D name="…" size={40} alt="" />`; yazı yanında Lucide ikonu 16–20 px, `aria-hidden="true"`.
- Metin "sen" diliyle, kısa; butonlar fiille başlar ("Mentor bul", "Kaydet").
- Erişilebilirlik: tıklanan her öğede `focus-ring`, ikon butonlarında `aria-label` / `sr-only` metin, açık + koyu tema ve 375 px kontrolü.

`npm run lint` renk kodu, gradyan, emoji ve ünlemi otomatik yakalar (`scripts/check-design.js`).
