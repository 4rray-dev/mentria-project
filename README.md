# MENTRIA

Akademiler için mentor–mentee eşleştirme, görüşme planlama, ilerleme takibi ve raporlama platformu.

Canlı sürüm: [mentria.4rray.dev](https://mentria.4rray.dev)

## Teknolojiler

- React 19 (Vite) · JavaScript
- Tailwind CSS v4
- React Router
- Recharts (grafikler), SheetJS (Excel dışa aktarım)
- Backend: Supabase (sonraki aşama; şimdilik tarayıcıda mock veri)
- Yayın: GitHub Pages + GitHub Actions

## Kurulum

```bash
git clone https://github.com/4rray-dev/mentria-project.git
cd mentria-project
git checkout dev
npm ci
npm run dev
```

- Node.js 22 önerilir (Vite 8 en az 20.19 ister).
- Bağımlılıkları `npm install` ile değil `npm ci` ile kur. `npm ci` kilit dosyasındaki (`package-lock.json`) sürümlerin aynısını kurar, böylece herkeste aynı sürümler olur.
- Uygulama `http://localhost:5173` adresinde açılır.

### Ortam değişkenleri

`.env.example` dosyasını `.env.local` adıyla kopyala. Şu an uygulama mock veriyle çalıştığı için değerleri doldurman gerekmez; Supabase'e geçişte kullanılacaklar.

| Değişken                 | Açıklama                                  |
| ------------------------ | ----------------------------------------- |
| `VITE_SUPABASE_URL`      | Supabase proje adresi                     |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon (herkese açık) API anahtarı |

`.env.local` git'e eklenmez. Gerçek anahtarları commit'leme.

## Demo hesapları

Tüm hesapların şifresi `mentria123`. Geliştirme modunda giriş ekranındaki butonlar formu otomatik doldurur.

| Rol                | E-posta                        | Kişi                                  |
| ------------------ | ------------------------------ | ------------------------------------- |
| Mentee             | `ece.polat@kuzeyakademi.test`  | Ece Polat                             |
| Mentor             | `elif.sahin@kuzeyakademi.test` | Elif Şahin                            |
| Akademi yöneticisi | `yonetici@kuzeyakademi.test`   | Kerem Yıldız, Kuzey Yazılım Akademisi |
| Süper admin        | `admin@mentria.test`           | Selin Aydın (ilk girişte oluşur)      |

- Veriler tarayıcının localStorage'ında `mentria:` önekiyle tutulur. Demoyu sıfırlamak için bu anahtarları sil ve sayfayı yenile.
- Demo tarihleri her zaman içinde bulunulan haftaya kaydırılır. Ayrıntı: [docs/veri-modeli.md](docs/veri-modeli.md)
- Sunum akışı: [docs/demo-senaryosu.md](docs/demo-senaryosu.md)

## Komutlar

| Komut             | Açıklama                       |
| ----------------- | ------------------------------ |
| `npm run dev`     | Geliştirme sunucusunu başlatır |
| `npm run build`   | Canlı sürüm için derler        |
| `npm run preview` | Derlenen sürümü yerelde açar   |
| `npm run lint`    | Kod ve tasarım dili kontrolü   |
| `npm run format`  | Kodu Prettier ile düzenler     |

## Klasör Yapısı

```
src/
├── assets/        # Logo ve görseller
├── components/ui/ # Ortak bileşenler (Button, Input, Modal, Icon3D...)
├── features/      # Modüllere özel bileşenler
├── pages/         # Rol bazında sayfalar (mentee, mentor, admin, superadmin...)
├── layouts/       # Sayfa iskeletleri
├── routes/        # Yönlendirme ve rol korumaları
├── services/      # Veri erişimi (mock → Supabase)
├── mocks/         # Demo verisi (JSON tablolar)
├── context/       # React Context (Auth, Tema...)
├── hooks/         # Özel hook'lar
├── utils/         # Yardımcı fonksiyonlar
└── index.css      # Tasarım token'ları (renk, yazı, boşluk)
public/            # Doğrudan yayınlanan dosyalar (favicon, robots.txt, CNAME)
scripts/           # Tasarım dili kontrolü
docs/              # Proje dokümanları (veri modeli, tasarım dili, sayfa haritası...)
.github/           # Deploy akışı, PR şablonu, CODEOWNERS
```

## Yayın (deploy)

- `main` branch'ine her push'ta (yani `dev` → `main` birleştirmesinde) GitHub Actions (`.github/workflows/deploy.yml`) lint ve build çalıştırır, sonucu GitHub Pages'e yükler.
- Alan adı `mentria.4rray.dev`, GitHub → Settings → Pages → Custom domain bölümünde tanımlı. `public/CNAME` da aynı değeri tutar.
- Tek sayfalık uygulama olduğu için build sonrası `index.html`, `404.html` olarak kopyalanır. Böylece `/admin/reports` gibi bir adres doğrudan açıldığında da sayfa çalışır.
- Elle yayın: GitHub → Actions → Deploy → Run workflow.
- Lint ya da build hata verirse yayın yapılmaz, sitede önceki sürüm kalır.
- Geliştirme `dev`'de sürer; canlıya almak için `dev` → `main` PR'ı açılıp birleştirilir.

## Supabase'e geçiş notları

- Veri modeli Supabase (PostgreSQL) tablolarıyla birebir uyumlu tasarlandı. Tablolar, alanlar ve ilişkiler: [docs/veri-modeli.md](docs/veri-modeli.md)
- Sayfalar veriye yalnızca `src/services/` üzerinden erişir. Geçişte servis fonksiyonlarının imzaları aynı kalır, yalnızca içleri değişir:
  - `src/services/db.js` yerine Supabase istemcisi gelir (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
  - `src/services/auth.js` Supabase Auth'a geçer (`signInWithPassword`, `signUp`, `resetPasswordForEmail`, `updateUser`).
- Mock'a özel bölümler kodda `⚠️ Mock` notuyla işaretli. Bunlar sunucu tarafına taşınacak:
  - Görüşme hatırlatmaları → zamanlanmış fonksiyon (cron)
  - Davet ve şifre e-postaları → Supabase Auth / e-posta servisi
  - Avatar ve akademi logosu → Supabase Storage
  - Akademi oluşturma ve rol değişiklikleri → yetkili RPC / Edge Function
- Erişim kuralları satır düzeyinde güvenlik (RLS) ile yazılmalı: her kullanıcı yalnızca kendi akademisinin verisini görür, süper admin tümünü.
- Demo verisi (`src/mocks/`) ve demo tarih kaydırma (`db.js`) canlıya geçişte silinecek.

## Git Branch ve PR Kuralları

- `main` branch'ine doğrudan push atılamaz.
- Geliştirmeler `dev` branch'inden açılan feature branch'lerinde yapılır.
- Branch adı: `feature/fe-<numara>-<açıklama>` (örnek: `feature/fe-02-layout`)
- Görev bitince `dev` branch'ine Pull Request açılır.
- Proje tamamlandığında `dev` → `main` birleştirilir.

Adım adım çalışma düzeni için: [CONTRIBUTING.md](CONTRIBUTING.md)

## Ekip

| Kişi          | GitHub                                           |
| ------------- | ------------------------------------------------ |
| Yasin Kaya    | [@YsnKayaa](https://github.com/YsnKayaa)         |
| Emre Öksüz    | [@eoksuz0](https://github.com/eoksuz0)           |
| Tunahan Balcı | [@tunahqnncode](https://github.com/tunahqnncode) |
