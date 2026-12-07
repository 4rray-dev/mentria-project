# MENTRIA – Sayfa Haritası ve Low-fi Wireframe

> **Görev:** FE-03 · Sayfa haritası ve low-fi wireframe (#3)
> **Sorumlu:** Tunahan Balcı
> **Durum:** Onaylandı – 30.11.2026 (Yasin, Emre, Tunahan)

Bu doküman; tüm rollerin göreceği ekranları, rota (URL) yapısını, rol bazlı menüleri, ana kullanıcı akışlarını ve her ana ekranın kaba (low-fi) wireframe'ini içerir. FE-07 (layout & routing) ve sonraki tüm sayfa görevleri bu dokümanı referans alır.

---

## 1. Roller

| Rol                   | Kod (`role`)    | Kısaca                                                                   |
| --------------------- | --------------- | ------------------------------------------------------------------------ |
| Süper Admin           | `super_admin`   | Platformdaki tüm akademileri yönetir                                     |
| Akademi Yöneticisi    | `academy_admin` | Kendi akademisinin kullanıcılarını, eşleşmelerini ve raporlarını yönetir |
| Mentor                | `mentor`        | Talepleri kabul eder, müsaitlik açar, görüşme yapar, hedef belirler      |
| Mentee                | `mentee`        | Mentor bulur, talep gönderir, randevu alır, hedeflerini takip eder       |
| Ziyaretçi (giriş yok) | –               | Tanıtım sayfası, giriş ve kayıt ekranları                                |

## 2. Rota kuralları

- Rol kodları [veri modelindeki](veri-modeli.md) `profiles.role` değerleriyle aynıdır: `super_admin`, `academy_admin`, `mentor`, `mentee`. Kodda yetki kontrolü her zaman bu değerlerle yapılır.
- Role özel sayfalar rol önekiyle başlar. URL önekleri kısa tutuldu, rol kodu ile karıştırılmamalı:

| Rol kodu (`profiles.role`) | URL öneki         |
| -------------------------- | ----------------- |
| `super_admin`              | `/superadmin/...` |
| `academy_admin`            | `/admin/...`      |
| `mentor`                   | `/mentor/...`     |
| `mentee`                   | `/mentee/...`     |

- Birden fazla rolün kullandığı sayfalar öneksizdir: `/sessions`, `/goals`, `/notifications`, `/profile`, `/settings`
- Rota yolları İngilizce, ekrandaki tüm metinler Türkçe.
- Giriş sonrası her rol kendi ana sayfasına düşer:

| Rol                | Giriş sonrası yönlendirme                    |
| ------------------ | -------------------------------------------- |
| Süper Admin        | `/superadmin`                                |
| Akademi Yöneticisi | `/admin`                                     |
| Mentor             | `/mentor`                                    |
| Mentee             | `/mentee` (ilk girişte `/mentee/onboarding`) |

- Yetkisiz rota → `/403`, tanımsız rota → `404` (FE-07, FE-29).

## 3. Ekran listesi

**Layout:** `Public` = PublicLayout (sidebar yok), `App` = AppLayout (sidebar + üst bar), `Tam` = tam ekran (sidebar yok, giriş gerekli).

### 3.1 Herkese açık

| #   | Ekran                     | Rota                  | Layout | Görev    | Dosya                               | Wireframe                                  |
| --- | ------------------------- | --------------------- | ------ | -------- | ----------------------------------- | ------------------------------------------ |
| P1  | Tanıtım (Landing)         | `/`                   | Public | FE-23    | `src/pages/public/Landing.jsx`      | [01](wireframes/01-landing.svg)            |
| P2  | Giriş                     | `/login`              | Public | FE-13    | `src/pages/auth/Login.jsx`          | [02](wireframes/02-giris.svg)              |
| P3  | Şifremi unuttum           | `/forgot-password`    | Public | FE-13    | `src/pages/auth/ForgotPassword.jsx` | [02](wireframes/02-giris.svg)              |
| P3b | Yeni şifre belirle        | `/reset-password`     | Public | Supabase | `src/pages/auth/ResetPassword.jsx`  | –                                          |
| P4  | Davet koduyla kayıt       | `/register?code=XXXX` | Public | FE-13    | `src/pages/auth/Register.jsx`       | [03](wireframes/03-kayit.svg)              |
| P5  | Stil rehberi (geliştirme) | `/styleguide`         | Public | FE-04    | `src/pages/StyleGuide.jsx`          | –                                          |
| P6  | 403 Yetkisiz              | `/403`                | Public | FE-29    | `src/pages/errors/Forbidden.jsx`    | [24](wireframes/24-ayarlar-ve-hatalar.svg) |
| P7  | 404 Bulunamadı            | `*`                   | Public | FE-29    | `src/pages/errors/NotFound.jsx`     | [24](wireframes/24-ayarlar-ve-hatalar.svg) |

### 3.2 Mentee

| #   | Ekran                  | Rota                  | Layout | Görev | Dosya                                  | Wireframe                                 |
| --- | ---------------------- | --------------------- | ------ | ----- | -------------------------------------- | ----------------------------------------- |
| E1  | İlk giriş (onboarding) | `/mentee/onboarding`  | Tam    | FE-33 | `src/pages/mentee/Onboarding.jsx`      | [05](wireframes/05-mentee-onboarding.svg) |
| E2  | Ana sayfa              | `/mentee`             | App    | FE-31 | `src/pages/mentee/MenteeDashboard.jsx` | [06](wireframes/06-mentee-dashboard.svg)  |
| E3  | Mentor bul             | `/mentee/mentors`     | App    | FE-12 | `src/pages/mentee/MentorList.jsx`      | [07](wireframes/07-mentor-listesi.svg)    |
| E4  | Mentor detayı + talep  | `/mentee/mentors/:id` | App    | FE-14 | `src/pages/mentee/MentorDetail.jsx`    | [08](wireframes/08-mentor-detay.svg)      |
| E5  | Taleplerim             | `/mentee/requests`    | App    | FE-17 | `src/pages/mentee/MyRequests.jsx`      | [12](wireframes/12-taleplerim.svg)        |
| E6  | Randevu al             | `/mentee/book`        | App    | FE-21 | `src/pages/mentee/BookSession.jsx`     | [09](wireframes/09-randevu-al.svg)        |

### 3.3 Mentor

| #   | Ekran          | Rota                   | Layout | Görev | Dosya                                   | Wireframe                                |
| --- | -------------- | ---------------------- | ------ | ----- | --------------------------------------- | ---------------------------------------- |
| M1  | Ana sayfa      | `/mentor`              | App    | FE-31 | `src/pages/mentor/MentorDashboard.jsx`  | [13](wireframes/13-mentor-dashboard.svg) |
| M2  | Gelen talepler | `/mentor/requests`     | App    | FE-17 | `src/pages/mentor/IncomingRequests.jsx` | [14](wireframes/14-gelen-talepler.svg)   |
| M3  | Müsaitliğim    | `/mentor/availability` | App    | FE-19 | `src/pages/mentor/Availability.jsx`     | [15](wireframes/15-musaitlik.svg)        |

### 3.4 Akademi Yöneticisi

| #   | Ekran            | Rota              | Layout | Görev               | Dosya                                 | Wireframe                                |
| --- | ---------------- | ----------------- | ------ | ------------------- | ------------------------------------- | ---------------------------------------- |
| A1  | Akademi özeti    | `/admin`          | App    | FE-15               | `src/pages/admin/AdminDashboard.jsx`  | [16](wireframes/16-admin-dashboard.svg)  |
| A2  | Kullanıcılar     | `/admin/users`    | App    | FE-16               | `src/pages/admin/Users.jsx`           | [17](wireframes/17-kullanicilar.svg)     |
| A3  | Eşleşmeler       | `/admin/matches`  | App    | FE-20               | `src/pages/admin/Matches.jsx`         | [18](wireframes/18-eslesmeler.svg)       |
| A4  | Raporlar         | `/admin/reports`  | App    | FE-22, FE-25, FE-27 | `src/pages/admin/Reports.jsx`         | [19](wireframes/19-raporlar.svg)         |
| A5  | Akademi ayarları | `/admin/settings` | App    | FE-32               | `src/pages/admin/AcademySettings.jsx` | [20](wireframes/20-akademi-ayarlari.svg) |

### 3.5 Süper Admin

| #   | Ekran                       | Rota                                                      | Layout | Görev | Dosya                                  | Wireframe                                     |
| --- | --------------------------- | --------------------------------------------------------- | ------ | ----- | -------------------------------------- | --------------------------------------------- |
| S1  | Akademiler + platform özeti | `/superadmin`                                             | App    | FE-32 | `src/pages/superadmin/Academies.jsx`   | [21](wireframes/21-superadmin-akademiler.svg) |
| S2  | Akademi oluştur / düzenle   | `/superadmin/academies/new` · `/superadmin/academies/:id` | App    | FE-32 | `src/pages/superadmin/AcademyForm.jsx` | [21](wireframes/21-superadmin-akademiler.svg) |
| S3  | Raporlar (akademi seçerek)  | `/admin/reports?academy=:id`                              | App    | FE-22 | `src/pages/admin/Reports.jsx`          | [19](wireframes/19-raporlar.svg)              |

### 3.6 Ortak (giriş yapmış tüm roller)

| #   | Ekran                                    | Rota             | Kimler                 | Görev | Dosya                               | Wireframe                                  |
| --- | ---------------------------------------- | ---------------- | ---------------------- | ----- | ----------------------------------- | ------------------------------------------ |
| C1  | Görüşmelerim + not                       | `/sessions`      | Mentor, Mentee         | FE-24 | `src/pages/Sessions.jsx`            | [10](wireframes/10-gorusmelerim.svg)       |
| C2  | Hedefler ve adımlar                      | `/goals`         | Mentor, Mentee         | FE-26 | `src/pages/Goals.jsx`               | [11](wireframes/11-hedefler.svg)           |
| C3  | Bildirimler                              | `/notifications` | Tümü                   | FE-28 | `src/pages/Notifications.jsx`       | [23](wireframes/23-bildirimler.svg)        |
| C4  | Profilim                                 | `/profile`       | Mentor, Mentee         | FE-18 | `src/pages/profile/Profile.jsx`     | [22](wireframes/22-profil.svg)             |
| C5  | Profil düzenle                           | `/profile/edit`  | Mentor, Mentee         | FE-18 | `src/pages/profile/EditProfile.jsx` | [22](wireframes/22-profil.svg)             |
| C6  | Başka kullanıcının profili (salt okunur) | `/profile/:id`   | Tümü (yetki dahilinde) | FE-18 | `src/pages/profile/Profile.jsx`     | [22](wireframes/22-profil.svg)             |
| C7  | Hesap ayarları                           | `/settings`      | Tümü                   | FE-29 | `src/pages/Settings.jsx`            | [24](wireframes/24-ayarlar-ve-hatalar.svg) |

**Toplam:** 7 herkese açık + 6 mentee + 3 mentor + 5 yönetici + 3 süper admin + 7 ortak = **31 ekran**

### 3.7 Ekran değil ama her sayfada olan parçalar

| Parça                                       | Nerede             | Görev |
| ------------------------------------------- | ------------------ | ----- |
| AppLayout (sidebar + üst bar)               | Tüm `App` sayfalar | FE-07 |
| Tema seçici (Açık/Koyu/Sistem)              | Ayarlar · Görünüm  | FE-08 |
| Bildirim zili ve açılır panel               | Üst bar            | FE-28 |
| Kullanıcı menüsü (Profil · Ayarlar · Çıkış) | Üst bar            | FE-07 |
| Mobil hamburger çekmece (< 768px)           | AppLayout          | FE-07 |
| Rol değiştirici (yalnızca dev modunda)      | Sağ alt köşe       | FE-10 |
| Toast bildirimleri                          | Her sayfa          | FE-09 |

Wireframe: [04 – Uygulama iskeleti](wireframes/04-uygulama-iskeleti.svg)

## 4. Rol bazlı menüler (sidebar)

| Sıra | Mentee       | Mentor                 | Akademi Yöneticisi | Süper Admin |
| ---- | ------------ | ---------------------- | ------------------ | ----------- |
| 1    | Ana Sayfa    | Ana Sayfa              | Ana Sayfa          | Akademiler  |
| 2    | Mentor Bul   | Gelen Talepler (rozet) | Kullanıcılar       | Raporlar    |
| 3    | Taleplerim   | Müsaitliğim            | Eşleşmeler         |             |
| 4    | Görüşmelerim | Görüşmelerim           | Raporlar           |             |
| 5    | Hedeflerim   | Hedefler               | Akademi Ayarları   |             |

Notlar:

- **Profilim** ve **Ayarlar** menüde yer almaz; sağ üstteki kullanıcı menüsünden (Profilim · Ayarlar · Çıkış) açılır. Kullanıcının adı ve rolü de bu menüde görünür.
- **Randevu Al** menüde yer almaz. Mentee ana sayfasındaki "Mentorum" kartından ve Görüşmelerim sayfasından açılır. Eşleşmesi olmayan mentee bu sayfaya giremez, "Mentor bul" yönlendirmesi görür.
- Mentor menüsünde ayrı bir **Mentee'lerim** sayfası yoktur; mentee listesi mentor ana sayfasındaki kartta durur (Karar 2).
- **Bildirimler** menüde yer almaz, üst bardaki zilden açılır.
- Onboarding sayfası sidebar'sız, tam ekran açılır.

## 5. Erişim matrisi

✔ = erişebilir · – = erişemez (→ 403)

| Ekran                                                   | Ziyaretçi | Mentee | Mentor | Yönetici | Süper Admin |
| ------------------------------------------------------- | :-------: | :----: | :----: | :------: | :---------: |
| Landing, Giriş, Kayıt                                   |     ✔     |  ↪︎ \*  |  ↪︎ \*  |   ↪︎ \*   |    ↪︎ \*     |
| `/mentee/*`                                             |     –     |   ✔    |   –    |    –     |      –      |
| `/mentor/*`                                             |     –     |   –    |   ✔    |    –     |      –      |
| `/admin` (dashboard, kullanıcılar, eşleşmeler, ayarlar) |     –     |   –    |   –    |    ✔     |      –      |
| `/admin/reports`                                        |     –     |   –    |   –    |    ✔     |      ✔      |
| `/superadmin/*`                                         |     –     |   –    |   –    |    –     |      ✔      |
| `/sessions`, `/goals`                                   |     –     |   ✔    |   ✔    |    –     |      –      |
| `/profile`, `/profile/edit`                             |     –     |   ✔    |   ✔    |    –     |      –      |
| `/profile/:id`                                          |     –     |  ✔ ¹   |  ✔ ¹   |    ✔     |      ✔      |
| `/notifications`, `/settings`                           |     –     |   ✔    |   ✔    |    ✔     |      ✔      |

\* Giriş yapmış kullanıcı giriş/kayıt sayfasına gelirse kendi ana sayfasına yönlendirilir.
¹ Mentee yalnızca mentorlarının, mentor yalnızca kendi mentee'lerinin profilini görür.

## 6. Kullanıcı akışları

### 6.1 Mentee – kayıttan ilerlemeye (FE-34 senaryosu)

```mermaid
flowchart LR
  A[Davet linki] --> B[Kayıt /register]
  B --> C[Onboarding<br/>ilgi alanı · seviye · hedef]
  C --> D[Mentor Bul]
  D --> E[Mentor Detayı]
  E --> F[Talep gönder<br/>modal]
  F --> G{Mentor<br/>kabul etti mi?}
  G -- Hayır --> D
  G -- Evet --> H[Randevu Al]
  H --> I[Görüşmelerim]
  I --> J[Görüşme notunu oku]
  J --> K[Hedefler<br/>adımı tamamla → onaya gönder]
```

### 6.2 Mentor – talepten görüşmeye

```mermaid
flowchart LR
  A[Bildirim: yeni talep] --> B[Gelen Talepler]
  B -->|Kabul| C[Eşleşme oluşur]
  B -->|Reddet + gerekçe| X[Mentee'ye bildirim]
  C --> D[Müsaitliğim<br/>slot aç]
  D --> E[Mentee randevu alır]
  E --> F[Görüşmelerim]
  F --> G[Not gir + Tamamlandı<br/>veya Katılmadı]
  G --> H[Hedef oluştur]
  H --> I[Adım onayla]
```

### 6.3 Akademi Yöneticisi

```mermaid
flowchart LR
  A[Davet kodu ile kayıt] --> B[Akademi Özeti]
  B --> C[Kullanıcılar<br/>tekli / toplu davet]
  C --> D[Eşleşmeler<br/>manuel eşleştir]
  B --> E[Dikkat gerektirenler] --> F[Kullanıcı profili]
  B --> G[Raporlar<br/>filtre · grafik]
  G --> H[Excel / PDF indir]
  B --> I[Akademi Ayarları<br/>logo · renk · kontenjan]
```

### 6.4 Süper Admin (FE-35 senaryosu)

```mermaid
flowchart LR
  A[Giriş] --> B[Akademiler]
  B --> C[Yeni akademi<br/>ad · logo · renk · yönetici e-postası]
  C --> D[Yöneticiye davet kodu]
  B --> E[Akademiyi aktif/pasif yap]
  B --> F[Raporlar<br/>akademi seçerek]
```

## 7. Wireframe'ler

**Figma:** https://www.figma.com/design/3vBARYESjtYn6CvOk7gunA/MENTRIA-%E2%80%93-Low-fi-Wireframe?node-id=0-1&p=f&t=3PE5WQNWA6aFf2it-0

Tüm görseller `docs/wireframes/` klasöründe SVG olarak duruyor. Kaba taslak oldukları için renk yok; koyu dolgulu buton = birincil (neon sarı) buton. Sarı notlar geliştiriciye yönelik açıklamadır.

| #   | Ekran                        | Görsel                                         |
| --- | ---------------------------- | ---------------------------------------------- |
| 01  | Tanıtım sayfası              | ![01](wireframes/01-landing.svg)               |
| 02  | Giriş / şifremi unuttum      | ![02](wireframes/02-giris.svg)                 |
| 03  | Kayıt                        | ![03](wireframes/03-kayit.svg)                 |
| 04  | Uygulama iskeleti + mobil    | ![04](wireframes/04-uygulama-iskeleti.svg)     |
| 05  | Mentee onboarding            | ![05](wireframes/05-mentee-onboarding.svg)     |
| 06  | Mentee ana sayfası           | ![06](wireframes/06-mentee-dashboard.svg)      |
| 07  | Mentor bul                   | ![07](wireframes/07-mentor-listesi.svg)        |
| 08  | Mentor detayı + talep modalı | ![08](wireframes/08-mentor-detay.svg)          |
| 09  | Randevu al                   | ![09](wireframes/09-randevu-al.svg)            |
| 10  | Görüşmelerim + not           | ![10](wireframes/10-gorusmelerim.svg)          |
| 11  | Hedefler ve adımlar          | ![11](wireframes/11-hedefler.svg)              |
| 12  | Taleplerim                   | ![12](wireframes/12-taleplerim.svg)            |
| 13  | Mentor ana sayfası           | ![13](wireframes/13-mentor-dashboard.svg)      |
| 14  | Gelen talepler               | ![14](wireframes/14-gelen-talepler.svg)        |
| 15  | Müsaitlik                    | ![15](wireframes/15-musaitlik.svg)             |
| 16  | Yönetici ana sayfası         | ![16](wireframes/16-admin-dashboard.svg)       |
| 17  | Kullanıcılar ve davet        | ![17](wireframes/17-kullanicilar.svg)          |
| 18  | Eşleşmeler                   | ![18](wireframes/18-eslesmeler.svg)            |
| 19  | Raporlar                     | ![19](wireframes/19-raporlar.svg)              |
| 20  | Akademi ayarları             | ![20](wireframes/20-akademi-ayarlari.svg)      |
| 21  | Süper admin – akademiler     | ![21](wireframes/21-superadmin-akademiler.svg) |
| 22  | Profil                       | ![22](wireframes/22-profil.svg)                |
| 23  | Bildirimler                  | ![23](wireframes/23-bildirimler.svg)           |
| 24  | Ayarlar + 403 / 404          | ![24](wireframes/24-ayarlar-ve-hatalar.svg)    |

## 8. Ekip kararları (30.11.2026)

| #   | Soru                                    | Karar                                                                                 | Gerekçe                                                                                                                                                                                                                             |
| --- | --------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Rota dili                               | **İngilizce** (`/mentee/mentors`). Ekrandaki tüm metinler Türkçe.                     | Dosya, bileşen ve veri modeli adları İngilizce; rotalar da aynı dilde olunca kod tutarlı kalır. Türkçe karakter (ö, ü, ş) URL'de sorun çıkarmaz.                                                                                    |
| 2   | Mentor için ayrı "Mentee'lerim" sayfası | **Hayır** (v1'de yok).                                                                | Görev listesinde karşılığı yok, kapsamı büyütür. Mentor ana sayfasındaki "Mentee'lerim" kartı yeterli: karttaki kişiye tıklayınca `/profile/:id`, ilerlemesine tıklayınca `/goals?mentee=:id` açılır. İhtiyaç olursa v2'de eklenir. |
| 3   | Süper Admin raporları                   | **Akademi seçici** (`/admin/reports?academy=:id`). Varsayılan: listedeki ilk akademi. | FE-22 hesaplamaları akademi bazlı; aynı sayfa ve fonksiyonlar tekrar kullanılır. Platform geneli özet sayılar zaten `/superadmin` sayfasında var. Akademi seçici yalnızca `super_admin` rolünde görünür.                            |
| 4   | "Randevu Al" menüde ayrı madde          | **Hayır.**                                                                            | Yalnızca eşleşmesi olan mentee kullanabilir. Mentee ana sayfasındaki "Mentorum" kartından ve Görüşmelerim sayfasından açılır; menü sade kalır.                                                                                      |
| 5   | Branch adı                              | **`dev`**                                                                             | Repoda kullanılan branch. Teknik Kararlar sayfasındaki `develop` yazım hatası (Yasin).                                                                                                                                              |

## 9. Onay

- [x] Tüm ekranlar listelendi ve rollere eşlendi
- [x] Ana ekranların wireframe'leri hazır
- [x] Bölüm 8'deki sorular karara bağlandı
- [x] Rol kodları veri modeliyle (`docs/veri-modeli.md`) uyumlu hale getirildi
- [x] Ekip tarafından onaylandı — Yasin ☑ · Emre ☑ · Tunahan ☑ (30.11.2026)
