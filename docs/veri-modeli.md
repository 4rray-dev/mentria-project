# Veri Modeli

Veriler Supabase'de (PostgreSQL) tutulur. Tablolar, güvenlik kuralları (RLS) ve veritabanı fonksiyonları `supabase/schema.sql`, demo verisi `supabase/seed.sql` dosyasındadır. Kurulum: [supabase-kurulum.md](supabase-kurulum.md).

## Genel kurallar

- Her tabloda `id`, `academy_id` ve `created_at` alanları bulunur ve tüm kayıtlarda `academy_id` doludur.
- Tablo ve alan adları `snake_case` yazılır.
- `id` alanları `uuid`'dir. `profiles.id`, Supabase Auth kullanıcısının (`auth.users`) id'sidir.
- Zaman damgaları `timestamptz`'dir; uygulamaya ISO 8601 UTC metni olarak gelir (`2026-11-20T16:00:00.000Z`, `src/services/db.js`).
- Her tabloda bir de `row_no` sütunu vardır: kaydın eklenme sırası. Listeler bu sırayla döner, uygulamaya gönderilmez.

## Güvenlik (RLS)

- Kullanıcı yalnızca kendi akademisinin verisini okur ve yazar; süper admin tüm akademileri.
- Pasif kullanıcı ya da pasif akademinin kullanıcısı (süper admin hariç) veriye erişemez.
- Bildirimleri yalnızca alıcısı okur; başkasına bildirim gönderilebilir ama geri okunamaz.
- Davetleri yalnızca akademi yöneticisi ve süper admin görür. Kayıt sayfası daveti `get_invitation_by_code` fonksiyonuyla kontrol eder.
- Kullanıcı kendi profilinde rol, akademi, durum ve e-postayı değiştiremez; durumu akademi yöneticisi, rol ve akademiyi süper admin değiştirir.
- Süper adminin profili bir akademiye bağlıdır ama o akademinin listelerinde görünmez.
- Profil fotoğrafı ve akademi logosu Storage'daki `media` kovasında, `<akademi id>/avatars|logos/` klasöründe tutulur. Herkes okuyabilir, yalnızca akademinin kullanıcıları yazabilir.

## İlişki şeması

```mermaid
erDiagram
    academies ||--o{ profiles : ""
    profiles ||--o| mentor_details : ""
    profiles ||--o| mentee_details : ""
    profiles ||--o{ availability_slots : ""
    profiles ||--o{ mentorship_requests : ""
    profiles ||--o{ sessions : ""
    sessions ||--o| session_notes : ""
    profiles ||--o{ goals : ""
    goals ||--o{ milestones : ""
    profiles ||--o{ notifications : ""
    academies ||--o{ invitations : ""
```

## Tablolar

### academies

| Alan                  | Tip          | Açıklama                                                                  |
| --------------------- | ------------ | ------------------------------------------------------------------------- |
| `id`                  | uuid         |                                                                           |
| `academy_id`          | uuid         | Akademinin kendi `id` değeri                                              |
| `name`                | text         | Akademi adı                                                               |
| `logo_url`            | text \| null | Akademi logosu (Akademi Ayarları · FE-32)                                 |
| `primary_color`       | text \| null | Ana renk, `#rrggbb`; arayüzdeki marka rengini (`--brand`) değiştirir      |
| `status`              | text         | `active` \| `inactive` — pasif akademinin kullanıcıları giriş yapamaz     |
| `default_max_mentees` | int          | Mentor varsayılan kontenjanı (mentor profilindeki kapasite alanına gelir) |
| `created_at`          | timestamptz  |                                                                           |

### profiles

| Alan                       | Tip         | Açıklama                                                                                                                       |
| -------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `id`                       | uuid        |                                                                                                                                |
| `academy_id`               | uuid        | → `academies.id`                                                                                                               |
| `role`                     | text        | `super_admin` / `academy_admin` / `mentor` / `mentee`                                                                          |
| `first_name`               | text        |                                                                                                                                |
| `last_name`                | text        |                                                                                                                                |
| `email`                    | text        |                                                                                                                                |
| `avatar_url`               | text        | Profil fotoğrafı. Yoksa baş harfler gösterilir.                                                                                |
| `status`                   | text        | `active` / `inactive`. Pasif kullanıcı giriş yapamaz. Alan yoksa `active` sayılır.                                             |
| `linkedin_url`             | text        | LinkedIn profil adresi (opsiyonel)                                                                                             |
| `github_url`               | text        | GitHub profil adresi (opsiyonel)                                                                                               |
| `notification_preferences` | jsonb       | Bildirim tercihleri: `{ requests, sessions, reminders, notes, account }` → `false` olan kategori kapalı. Alan yoksa hepsi açık |
| `freeze_requested_at`      | timestamptz | Hesap dondurma talebi zamanı (Ayarlar). Talep yoksa `null`. Yönetici hesabı pasifleştirince talep kapanır (`null`)             |
| `freeze_reason`            | text        | Dondurma talebi gerekçesi (opsiyonel)                                                                                          |
| `created_at`               | timestamptz |                                                                                                                                |

### mentor_details

Mentor davetle kayıt olunca oluşturulur; kontenjan (`max_mentees`) akademinin varsayılanıyla başlar (`academies.default_max_mentees`, yoksa 5). Diğer alanları mentor profilini düzenleyince doldurur.

| Alan                       | Tip         | Açıklama                                                                                                           |
| -------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| `id`                       | uuid        |                                                                                                                    |
| `academy_id`               | uuid        | → `academies.id`                                                                                                   |
| `profile_id`               | uuid        | → `profiles.id` (rolü mentor)                                                                                      |
| `expertise`                | text[]      | Uzmanlık alanları                                                                                                  |
| `bio`                      | text        |                                                                                                                    |
| `experience_years`         | int         | Deneyim (yıl)                                                                                                      |
| `title`                    | text        | Ünvan                                                                                                              |
| `company`                  | text        | Şirket (opsiyonel)                                                                                                 |
| `session_duration_minutes` | int         | Görüşme süresi: `30` / `45` / `60`. Müsaitlik aralıkları bu süreye göre slotlara bölünür. Alan yoksa `60` sayılır. |
| `blocked_dates`            | date[]      | Mentorun kapattığı günler (izin). Bu tarihlerde slot gösterilmez. Alan yoksa boş liste sayılır.                    |
| `meeting_url`              | text        | Mentorun görüşme linki (Meet / Zoom). Yeni randevulara kopyalanır. Opsiyonel                                       |
| `max_mentees`              | int         | Kontenjan: aynı anda alabileceği en fazla mentee                                                                   |
| `created_at`               | timestamptz |                                                                                                                    |

### mentee_details

| Alan          | Tip         | Açıklama                                 |
| ------------- | ----------- | ---------------------------------------- |
| `id`          | uuid        |                                          |
| `academy_id`  | uuid        | → `academies.id`                         |
| `profile_id`  | uuid        | → `profiles.id` (rolü mentee)            |
| `bio`         | text        | Kısa bio (opsiyonel)                     |
| `interests`   | text[]      | İlgi alanları                            |
| `level`       | text        | `beginner` / `intermediate` / `advanced` |
| `career_goal` | text        | Kariyer hedefi (opsiyonel)               |
| `created_at`  | timestamptz |                                          |

### availability_slots

| Alan          | Tip         | Açıklama                      |
| ------------- | ----------- | ----------------------------- |
| `id`          | uuid        |                               |
| `academy_id`  | uuid        | → `academies.id`              |
| `mentor_id`   | uuid        | → `profiles.id`               |
| `day_of_week` | int         | `1` = Pazartesi … `7` = Pazar |
| `start_time`  | time        | `19:00` (İstanbul saati)      |
| `end_time`    | time        | `21:00` (İstanbul saati)      |
| `created_at`  | timestamptz |                               |

### mentorship_requests

| Alan               | Tip         | Açıklama                                                                                                               |
| ------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| `id`               | uuid        |                                                                                                                        |
| `academy_id`       | uuid        | → `academies.id`                                                                                                       |
| `mentee_id`        | uuid        | → `profiles.id`                                                                                                        |
| `mentor_id`        | uuid        | → `profiles.id`                                                                                                        |
| `message`          | text        |                                                                                                                        |
| `status`           | text        | `pending` / `accepted` / `rejected` / `ended`. `accepted` = aktif eşleşme, `ended` = yöneticinin sonlandırdığı eşleşme |
| `rejection_reason` | text        | Reddederken yazılan opsiyonel gerekçe                                                                                  |
| `accepted_at`      | timestamptz | Eşleşmenin başladığı an (mentor kabul edince ya da yönetici eşleştirince). Yoksa `created_at` kullanılır               |
| `ended_at`         | timestamptz | Eşleşmenin sonlandırıldığı an                                                                                          |
| `end_reason`       | text        | Sonlandırma gerekçesi (zorunlu)                                                                                        |
| `created_at`       | timestamptz |                                                                                                                        |

Bir mentee birden fazla mentorla eşleşebilir (her mentor farklı bir alanda yardım eder). Aynı mentor–mentee ikilisinin aynı anda tek aktif (`accepted`) eşleşmesi olur.

### sessions

| Alan               | Tip         | Açıklama                                                                                                                 |
| ------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| `id`               | uuid        |                                                                                                                          |
| `academy_id`       | uuid        | → `academies.id`                                                                                                         |
| `mentor_id`        | uuid        | → `profiles.id`                                                                                                          |
| `mentee_id`        | uuid        | → `profiles.id`                                                                                                          |
| `scheduled_at`     | timestamptz | Görüşme zamanı (başlangıç)                                                                                               |
| `topic`            | text        | Konu                                                                                                                     |
| `duration_minutes` | int         | Görüşme süresi (dk). Randevu anındaki mentor süresi. Alan yoksa `60` sayılır                                             |
| `mentee_note`      | text        | Mentee'nin randevu notu (opsiyonel)                                                                                      |
| `meeting_url`      | text        | Görüşme linki (Meet / Zoom). Opsiyonel                                                                                   |
| `status`           | text        | `scheduled` / `completed` / `cancelled` / `no_show`. `no_show` = mentee katılmadı (mentor işaretler, raporlarda sayılır) |
| `created_at`       | timestamptz |                                                                                                                          |

### session_notes

| Alan           | Tip         | Açıklama                                                                                       |
| -------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `id`           | uuid        |                                                                                                |
| `academy_id`   | uuid        | → `academies.id`                                                                               |
| `session_id`   | uuid        | → `sessions.id`                                                                                |
| `content`      | text        | Konuşulanlar (zorunlu)                                                                         |
| `action_items` | text        | Verilen ödev / aksiyon (opsiyonel)                                                             |
| `rating`       | int         | Mentee değerlendirmesi 1–5 (opsiyonel). Raporlardaki ortalama değerlendirme buradan hesaplanır |
| `created_at`   | timestamptz |                                                                                                |

### goals

| Alan          | Tip         | Açıklama                       |
| ------------- | ----------- | ------------------------------ |
| `id`          | uuid        |                                |
| `academy_id`  | uuid        | → `academies.id`               |
| `mentor_id`   | uuid        | → `profiles.id`                |
| `mentee_id`   | uuid        | → `profiles.id`                |
| `title`       | text        |                                |
| `description` | text        | Hedefin açıklaması (opsiyonel) |
| `target_date` | date        | Hedef tarih                    |
| `created_at`  | timestamptz |                                |

### milestones

| Alan         | Tip         | Açıklama                                                             |
| ------------ | ----------- | -------------------------------------------------------------------- |
| `id`         | uuid        |                                                                      |
| `academy_id` | uuid        | → `academies.id`                                                     |
| `goal_id`    | uuid        | → `goals.id`                                                         |
| `title`      | text        |                                                                      |
| `status`     | text        | `todo` / `in_progress` / `pending_approval` / `done`                 |
| `due_date`   | date        | Adımın son tarihi. Geçmişse ve adım tamamlanmadıysa gecikmiş sayılır |
| `created_at` | timestamptz |                                                                      |

### notifications

| Alan         | Tip         | Açıklama                                                                                      |
| ------------ | ----------- | --------------------------------------------------------------------------------------------- |
| `id`         | uuid        |                                                                                               |
| `academy_id` | uuid        | → `academies.id`                                                                              |
| `user_id`    | uuid        | → `profiles.id` (alıcı)                                                                       |
| `type`       | text        | Bildirim türü (aşağıdaki liste). Tıklanınca gidilecek sayfayı ve tercih kategorisini belirler |
| `message`    | text        |                                                                                               |
| `session_id` | uuid        | → `sessions.id` (görüşmeyle ilgili bildirimlerde, opsiyonel)                                  |
| `is_read`    | boolean     | Okundu mu                                                                                     |
| `read_at`    | timestamptz | Okunduğu an (okunmadıysa `null`)                                                              |
| `created_at` | timestamptz |                                                                                               |

Bildirim türleri (`src/features/notifications/notificationTypes.js`):

| Tür                                                               | Alıcı              | Tercih kategorisi      | Tıklanınca             |
| ----------------------------------------------------------------- | ------------------ | ---------------------- | ---------------------- |
| `request_received`                                                | Mentor             | Talepler ve eşleşmeler | `/mentor/requests`     |
| `request_withdrawn`                                               | Mentor             | Talepler ve eşleşmeler | `/mentor/requests`     |
| `request_accepted` / `request_rejected`                           | Mentee             | Talepler ve eşleşmeler | `/mentee/requests`     |
| `match_created`                                                   | Mentor, mentee     | Talepler ve eşleşmeler | `/goals`               |
| `match_ended`                                                     | Mentor, mentee     | Talepler ve eşleşmeler | Rolün talepler sayfası |
| `session_scheduled` / `session_rescheduled` / `session_cancelled` | Mentor, mentee     | Görüşme planlama       | `/sessions`            |
| `session_no_show`                                                 | Mentee             | Görüşme planlama       | `/sessions`            |
| `session_reminder`                                                | Mentor, mentee     | Görüşme hatırlatmaları | `/sessions`            |
| `session_note`                                                    | Mentee             | Görüşme notları        | `/sessions`            |
| `account_freeze_request`                                          | Akademi yöneticisi | Hesap talepleri        | `/admin/users`         |

Görüşme hatırlatması (24 saatten az kalan planlı görüşme) kullanıcı uygulamayı açtığında oluşturulur. Aynı görüşme için ikinci hatırlatmayı veritabanındaki tekillik kuralı engeller.

### invitations

| Alan         | Tip         | Açıklama             |
| ------------ | ----------- | -------------------- |
| `id`         | uuid        |                      |
| `academy_id` | uuid        | → `academies.id`     |
| `email`      | text        | Davet edilen e-posta |
| `role`       | text        | Davet edilen rol     |
| `code`       | text        | Davet kodu           |
| `created_at` | timestamptz |                      |

### demo_requests

Tanıtım sayfasındaki demo talep formu. Akademiye bağlı değildir. Herkes (giriş yapmadan) ekleyebilir, yalnızca süper admin okuyabilir.

| Alan           | Tip         | Açıklama             |
| -------------- | ----------- | -------------------- |
| `id`           | uuid        |                      |
| `name`         | text        | Başvuran kişi        |
| `email`        | text        |                      |
| `academy_name` | text        | Kurum / akademi adı  |
| `phone`        | text        | Opsiyonel            |
| `academy_size` | text        | `1-50`, `51-200` vb. |
| `message`      | text        | Opsiyonel            |
| `created_at`   | timestamptz |                      |

## Davetle kayıt

1. Kayıt formu davet kodunu `get_invitation_by_code` ile kontrol eder (rol, akademi adı, e-posta).
2. Supabase Auth'ta kullanıcı oluşturulur; kod, ad ve soyad kullanıcı bilgisine (`raw_user_meta_data`) yazılır.
3. Veritabanındaki `handle_new_user` tetikleyicisi daveti yeniden kontrol eder, profili oluşturur (mentorsa `mentor_details` kaydını akademinin varsayılan kontenjanıyla) ve daveti siler.

## Demo verisi

`supabase/seed.sql` iki akademiyi, 24 hesabı (6 mentor, 15 mentee, 2 akademi yöneticisi, 1 süper admin) ve yaklaşık üç aylık geçmişi yükler. Tüm demo hesapların şifresi `mentria123`. Seed tekrar çalıştırılabilir: Kuzey ve Ege akademileri ile demo hesaplar silinip baştan yüklenir.

**Demo tarihleri:** Veri 30 Kasım – 6 Aralık 2026 haftası "bu hafta" olacak şekilde yazıldı (öncesinde görüşme geçmişi, sonrasında planlı görüşmeler). Seed çalıştırıldığı haftaya göre bütün tarihleri tam hafta olarak kaydırır; haftanın günleri değişmez. Sunum haftasında seed'i yeniden çalıştırmak yeterli.

| Tablo                 | Kayıt                                                         |
| --------------------- | ------------------------------------------------------------- |
| `academies`           | 2                                                             |
| `profiles`            | 24 (6 mentor, 15 mentee, 2 akademi yöneticisi, 1 süper admin) |
| `mentor_details`      | 6                                                             |
| `mentee_details`      | 15                                                            |
| `availability_slots`  | 10                                                            |
| `mentorship_requests` | 14                                                            |
| `sessions`            | 65 (47 tamamlandı, 10 planlı, 4 iptal, 4 katılmadı)           |
| `session_notes`       | 47 (her tamamlanan görüşmeye bir not)                         |
| `goals`               | 10                                                            |
| `milestones`          | 24                                                            |
| `notifications`       | 18                                                            |
| `invitations`         | 5                                                             |
