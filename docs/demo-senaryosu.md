# Demo senaryosu

Sunumda MENTRIA'yı uçtan uca göstermek için adım adım akış. Toplam süre yaklaşık 12–15 dakika.

## Hazırlık

- Supabase SQL Editor'de `supabase/seed.sql` dosyasını çalıştır. Kuzey ve Ege akademileri, demo hesaplar ve geçmişleri baştan yüklenir. Prova sırasında oluşturduğun yeni akademiler silinmez; gerekirse kurulum rehberindeki silme komutunu kullan (`docs/supabase-kurulum.md`).
- Seed, tarihleri çalıştırıldığı haftaya kaydırır (bkz. `docs/veri-modeli.md` → Demo verisi). Bu yüzden seed'i sunum haftasında çalıştır; "bu hafta" ve "sıradaki görüşme" kartları dolu görünür.
- Sunumdan önce bir kez tüm hesaplarla giriş yapıp ekranları kontrol et.
- İki ayrı tarayıcı profili (ya da gizli pencere) açık tut. Davet ve kayıt adımında hesap değiştirmek kolaylaşır.

## Demo hesapları

Tüm hesapların şifresi `mentria123`.

| Rol                | E-posta                      | Kişi                                  |
| ------------------ | ---------------------------- | ------------------------------------- |
| Süper admin        | admin@mentria.test           | Platform yöneticisi                   |
| Akademi yöneticisi | yonetici@kuzeyakademi.test   | Kerem Yıldız, Kuzey Yazılım Akademisi |
| Mentor             | elif.sahin@kuzeyakademi.test | Elif Şahin, Frontend                  |
| Mentee             | ece.polat@kuzeyakademi.test  | Ece Polat, Burak Demir'in mentee'si   |

## Akış

### 1. Açılış ve süper admin (2 dk)

1. Landing sayfasını kısaca göster, ardından süper admin ile giriş yap.
2. Akademiler panelinde platform özetini anlat: 2 akademi, toplam kullanıcı, aktif eşleşme, bu ayki görüşme.
3. "Yeni akademi" ile örnek bir akademi oluştur (ad, yönetici e-postası). Oluşan yönetici davet linkini kopyala.
4. İstersen Kuzey Yazılım Akademisi satırından "Rapor" ile akademi filtresinin çalıştığını göster.

### 2. Akademi yöneticisi kaydı ve davetler (3 dk)

1. Kopyaladığın davet linkini ikinci pencerede aç, yöneticiyi kaydet.
2. Kullanıcılar → "Davet et" ile bir mentor davet et. Ardından "Toplu davet" ile birkaç mentee ekle; geçersiz ve tekrar eden satırların atlandığını göster.
3. Davet linkiyle bir mentor kaydı yap. Yeni mentor hemen eşleştirilebilir, kontenjanı akademinin varsayılanıyla başlar.

Zaman kısıtlıysa bu bölümü atla, doğrudan Kuzey Yazılım Akademisi yöneticisiyle devam et.

### 3. Hazır akademi: yönetici görünümü (3 dk)

Kuzey Yazılım Akademisi yaklaşık üç aylık geçmişle gelir.

1. `yonetici@kuzeyakademi.test` ile giriş yap. Akademi Özeti: 3 mentor, 8 mentee, 2 eşleşmemiş mentee, bu ayki görüşmeler, son aktiviteler.
2. Eşleşmeler → Eşleşmemiş mentee'ler: Yusuf Aksoy'un bekleyen talebi var, İrem Doğan'ın yok. İrem'i manuel olarak bir mentorla eşleştir.
3. Kullanıcılar → Bekleyen davetler: iki açık davet, linki kopyala ve iptal et işlemleri.

### 4. Mentor görünümü (2 dk)

1. `elif.sahin@kuzeyakademi.test` ile giriş yap. Panelde bu haftanın görüşmeleri, mentee'lerin ilerlemesi ve onay bekleyen adım görünür.
2. Onay bekleyen "Siteyi canlıya almak" adımını onayla; mentee'nin ilerleme yüzdesi güncellenir.
3. Geçmiş bir görüşmeye not gir, görüşmeyi tamamlandı olarak işaretle.
4. Müsaitlik sayfasını kısaca göster.

### 5. Mentee görünümü (2 dk)

1. `ece.polat@kuzeyakademi.test` ile giriş yap. Sıradaki görüşme, mentor kartı, aktif hedef ve gecikmiş adım görünür.
2. "Randevu al" ile mentorun müsait saatlerinden bir görüşme planla.
3. Hedeflerim sayfasında bir adımı tamamlandı olarak işaretle; adım mentorun onayına düşer.
4. Son görüşme notunu aç, mentorun yazdığı aksiyon maddelerini göster.

### 6. Raporlar ve dışa aktarım (2 dk)

1. Yönetici hesabına dön, Raporlar → "Son 3 ay".
2. Özet kartları: toplam görüşme, tamamlanan, iptal, katılmadı, katılım oranı, hedef tamamlama, ortalama puan.
3. Grafikler: haftalık trend, durum dağılımı, mentor yükü, uzmanlığa göre hedef tamamlama.
4. Mentor performans tablosu ve risk altındaki mentee'ler listesi.
5. Mentor ya da uzmanlık filtresi uygula, ardından "Excel indir" ve "PDF indir" ile dosyaları göster.

### 7. Kapanış (1 dk)

- Tema ve hesap ayarlarını (Ayarlar) kısaca göster.
- Mobil görünüm için tarayıcıyı daraltıp menünün nasıl açıldığını göster.

## Olası sorular

- **Veri nerede tutuluyor?** Supabase'de (PostgreSQL). Her kullanıcı yalnızca kendi akademisinin verisini görür; bu kural veritabanında satır düzeyinde güvenlik (RLS) ile uygulanır.
- **Sunum sırasında veri bozulursa?** SQL Editor'de `supabase/seed.sql` dosyasını yeniden çalıştır, sayfayı yenile.
