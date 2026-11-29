# MENTRIA

Akademiler için mentor–mentee eşleştirme, görüşme planlama, ilerleme takibi ve raporlama platformu.

## Teknolojiler

- React (Vite) · JavaScript
- Tailwind CSS
- React Router
- Backend: Supabase (sonraki aşama; şimdilik mock veri)

## Kurulum

```bash
git clone https://github.com/4rray-dev/mentria-project.git
cd mentria-project
git checkout dev
npm install
npm run dev
```

## Komutlar

| Komut            | Açıklama                       |
| ---------------- | ------------------------------ |
| `npm run dev`    | Geliştirme sunucusunu başlatır |
| `npm run build`  | Canlı sürüm için derler        |
| `npm run lint`   | Kod hatalarını kontrol eder    |
| `npm run format` | Kodu Prettier ile düzenler     |

## Klasör Yapısı

```
src/
├── assets/        # Logo, görseller, 3D ikonlar
├── components/ui/ # Ortak bileşenler (Button, Input, Modal...)
├── features/      # Modüllere özel bileşenler
├── pages/         # Sayfalar
├── layouts/       # Sayfa iskeletleri
├── routes/        # Yönlendirme
├── services/      # Veri erişimi (mock → Supabase)
├── mocks/         # Örnek veriler
├── context/       # React Context (Auth, Tema...)
├── hooks/         # Özel hook'lar
└── utils/         # Yardımcı fonksiyonlar
docs/              # Proje dokümanları
```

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
