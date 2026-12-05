# FE-34 · Uçtan uca test: mentor–mentee akışı

Tarih: 05.12.2026 · Kapsam: FE-01 – FE-33 ve FE-30 düzeltmeleri sonrası `dev` dalı

Senaryo: **mentee kayıt → mentor bulma → talep → mentor kabul → müsaitlik → randevu → görüşme notu → hedef/adım → ilerleme**

## 1. Ortam

| Konu        | Değer                                                                                                                               |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Tarayıcı    | Chromium (Playwright ile otomatik), `npm run dev`                                                                                   |
| Ekran       | 1280 px ve 375 px (mobil)                                                                                                           |
| Saat dilimi | Europe/Istanbul; ayrıca America/New_York (yurt dışındaki kullanıcı)                                                                 |
| Saat        | Sabitlendi: Cumartesi 5 Aralık 2026 10:00 (İstanbul). Görüşme sonrası adımlarda Pazartesi 7 Aralık 11:00                            |
| Veri        | Boş tarayıcı depolaması (her koşuda mock veri baştan yüklenir)                                                                      |
| Hesaplar    | Yeni mentee **Deniz Arslan** (davet kodu `KUZEY-Y3T9`), mentor **Elif Şahin** ve mentee **Ece Polat** (demo hesaplar, `mentria123`) |
| Konsol      | Her adımda tarayıcı konsolundaki `error` / `warning` mesajları ve yakalanmamış hatalar kaydedildi                                   |

## 2. Ana senaryo

Her adım arayüzden yapıldı (form doldurma, buton tıklama); sonuç hem ekranda hem kayıtlı veride kontrol edildi.

| #   | Adım                    | Nasıl                                                                                            | Beklenen                                                                                                 | Sonuç |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ----- |
| 1   | Mentee kayıt            | `/register?code=KUZEY-Y3T9` → ad, soyad, e-posta, şifre → Hesabımı oluştur                       | Mentee profili Kuzey akademisinde oluşur; davet kodu silinir (tek kullanımlık); onboarding açılır        | ✓     |
| 2   | Onboarding              | İleri → Frontend + Başlangıç → İleri → kariyer hedefi → Tamamla                                  | Seçimler profile kaydedilir; ilgi alanıyla eşleşen mentorlar önerilir (Elif Şahin, Zeynep Koç)           | ✓     |
| 3   | Mentor bulma            | Tüm mentorları gör → "Elif" ara → Detay                                                          | Arama tek sonuç verir; mentor detayı açılır                                                              | ✓     |
| 4   | Talep                   | Mentorluk Talep Et → en az 50 karakter mesaj → Gönder                                            | Talep `pending` kaydedilir; mentora bildirim gider; Taleplerim'de "Beklemede" görünür                    | ✓     |
| 5   | Mentor kabul            | Elif ile giriş → Gelen Talepler → Kabul Et                                                       | Talep `accepted` + `accepted_at`; menteeye "… mentorluk talebini kabul etti." bildirimi                  | ✓     |
| 6   | Müsaitlik               | Müsaitliğim → Pazartesi 10:00–11:30 → Aralık ekle                                                | Aralık kaydedilir; haftalık görünümde 45 dk'lık 10:00 ve 10:45 slotları çıkar                            | ✓     |
| 7   | Randevu                 | Deniz ile giriş → Randevu Al → 7 Aralık 10:00 → konu → Randevuyu oluştur                         | Görüşme `scheduled`, 45 dk, mentorun Meet linkiyle; mentora bildirim; ana sayfada "Sıradaki görüşme"     | ✓     |
| 8   | Görüşme notu            | Saat görüşme sonrasına alınır → Elif → Görüşmelerim → Not gir → Konuşulanlar + ödev → Tamamlandı | Görüşme `completed`, not kaydedilir; menteeye not bildirimi                                              | ✓     |
| 9   | Hedef / adım            | Hedefler → Mentee: Deniz Arslan → Yeni hedef → 2 adım ekle                                       | Hedef ve 2 adım kaydedilir; ilerleme %0                                                                  | ✓     |
| 10  | Adım tamamlama (mentee) | Deniz → Hedeflerim → Tamamladım                                                                  | Adım "Onay bekliyor" (`pending_approval`)                                                                | ✓     |
| 11  | Onay (mentor)           | Elif → Ana Sayfa → Onay bekleyen adımlar → Onayla                                                | Adım `done`; Mentee'lerim'de Deniz %50                                                                   | ✓     |
| 12  | İlerleme                | Deniz → Ana Sayfa, Hedeflerim, Görüşmelerim (Geçmiş), Bildirimler                                | Aktif hedef %50, bekleyen adımda kalan adım, son görüşme notu, geçmiş görüşme ve 2 bildirim (kabul, not) | ✓     |

Senaryo üç ortamda da baştan sona hatasız tamamlandı: **1280 px**, **375 px** ve **America/New_York saat dilimi** (görüşme saati her ortamda İstanbul'a göre 10:00, kayıtta `2026-12-07T07:00:00Z`).

## 3. Uç durumlar

| Adım         | Durum                                           | Beklenen / görülen                                                  | Sonuç |
| ------------ | ----------------------------------------------- | ------------------------------------------------------------------- | ----- |
| Kayıt        | Davet başka e-postaya gönderilmiş               | "Bu davet farklı bir e-posta adresine gönderilmiş." · hesap açılmaz | ✓     |
| Kayıt        | Kullanılmış davet kodu                          | "Davet kodu geçersiz veya kullanılmış."                             | ✓     |
| Onboarding   | "Daha sonra"                                    | Ana sayfaya geçer; tekrar girişte akış açılmaz                      | ✓     |
| Talep        | 50 karakterden kısa mesaj                       | Hata mesajı, talep kaydedilmez                                      | ✓     |
| Talep        | Gönderildikten sonra                            | Buton "Talep gönderildi" (pasif); ikinci talep oluşmaz              | ✓     |
| Talep        | Eşleşilen mentorun detayı                       | "Mentorun" + "Randevu al"                                           | ✓     |
| Kontenjan    | Mentor 3 / 3 dolu                               | Listede "Dolu"; "Yalnızca müsait olanlar" filtresinde görünmez      | ✓     |
| Kontenjan    | Dolu mentora gelen talebi kabul                 | Kontenjan uyarısı; talep beklemede kalır, kontenjan aşılmaz         | ✓     |
| Müsaitlik    | Var olan aralıkla çakışma                       | "Salı 19:00–21:00 aralığıyla çakışıyor."                            | ✓     |
| Müsaitlik    | Bitiş başlangıçtan önce                         | "Bitiş saati başlangıç saatinden sonra olmalı."                     | ✓     |
| Randevu      | Geçmiş saatler                                  | Seçilemez (takvimde yok)                                            | ✓     |
| Randevu      | Alınmış saat                                    | "…, dolu" olarak gri ve pasif                                       | ✓     |
| Randevu      | Eşleşmediği mentorun adresi (`?mentor=usr-001`) | Yalnızca kendi mentoru (Ece için Burak Demir) seçilebilir           | ✓     |
| Hatırlatma   | Görüşmeye 24 saatten az kala                    | Tek hatırlatma bildirimi; sayfa yenilense de ikincisi oluşmaz       | ✓     |
| Görüşme notu | Görüşme başlamadan                              | "Not gir" butonu yok                                                | ✓     |
| Görüşme notu | Boş / 10 karakterden kısa not                   | "Tamamlandı" pasif / "Konuşulanları en az 10 karakterle yaz."       | ✓     |
| Hedef        | Boş başlık, tarihsiz hedef                      | "Hedef başlığını yaz.", "Hedef tarihi seç."                         | ✓     |
| Adım         | Boş adım                                        | "Adım başlığını yaz.", "Son tarihi seç."                            | ✓     |
| Hedef        | Mentee hedef sayfası                            | Yeni hedef / Düzenle / Adım ekle / Onayla görünmez                  | ✓     |

## 4. Ek akışlar

| Akış                                      | Beklenen                                                                                | Sonuç |
| ----------------------------------------- | --------------------------------------------------------------------------------------- | ----- |
| Talebi geri çekme                         | Talep silinir; mentora "geri çekti" bildirimi                                           | ✓     |
| Talebi gerekçeyle reddetme                | Mentee Taleplerim → Geçmiş'te gerekçeyi görür; aynı mentora yeniden talep gönderebilir  | ✓     |
| Ana sayfadan "Yeniden planla"             | Randevu sayfası yeniden planlama modunda açılır; yeni saat kaydedilir; mentora bildirim | ✓     |
| Görüşme iptali                            | Durum `cancelled`; mentora bildirim; saat yeniden boş                                   | ✓     |
| Bildirim tercihi kapalı (Görüşme notları) | Not girilse de menteeye bildirim gitmez                                                 | ✓     |
| "Katılmadı"                               | Durum `no_show`; menteeye bildirim                                                      | ✓     |
| Bildirime tıklama                         | İlgili sayfa (Görüşmelerim) açılır, bildirim okundu olur                                | ✓     |

## 5. Bulunan hatalar ve düzeltmeler

| #   | Hata                                                                                                                                                                                                                                       | Önem  | Düzeltme                                                                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | --------------------------------------------------------------------------------------------------------------------- |
| 1   | Yurt dışındaki kullanıcıda "Gecikti" etiketi sayfalar arasında tutarsızdı. Örnek: İstanbul'da 7 Aralık 01:00 (New York'ta 6 Aralık 17:00), son tarihi 6 Aralık olan adım ana sayfada "Gecikti", Hedefler sayfasında gecikmemiş görünüyordu | Düşük | Hedefler sayfası bugünü İstanbul takvimine göre hesaplıyor (ana sayfalar ve randevu ile aynı) · `src/pages/Goals.jsx` |

Kritik ya da senaryoyu durduran hata bulunmadı. Tüm adımlarda konsolda **0 hata / 0 uyarı**.

## 6. Gözlemler (hata değil)

- **Dolu mentora talep gönderilebiliyor.** Mentor kabul edemiyor (kontenjan uyarısı), talep beklemede kalıyor; kontenjan açılınca kabul edilebilir. Mentor listesinde "Dolu" etiketi zaten görünüyor. Talep butonunun kapatılması istenirse ürün kararı olarak ayrıca ele alınmalı.
- **Mock servis gecikmesi.** Her veri işlemi 300–500 ms sürüyor (Supabase'e benzesin diye); bildirim gibi ardışık kayıtlar 1–2 sn içinde tamamlanıyor. Kullanıcı tarafında sorun yok, otomatik testlerde bekleme gerekiyor.

## 7. Kabul kriterleri

| Kriter                                   | Durum                                                       |
| ---------------------------------------- | ----------------------------------------------------------- |
| Senaryo baştan sona hatasız tamamlanıyor | ✓ 12 / 12 adım · 1280 px, 375 px ve New York saat diliminde |
| Konsolda hata / uyarı yok                | ✓ Ana senaryo, uç durumlar ve ek akışlarda 0                |
| Kritik hata kalmadı                      | ✓ Kritik hata yok; bulunan 1 düşük önemli hata düzeltildi   |

## 8. Elle tekrar etmek için

1. `npm run dev` → tarayıcıda gizli pencere (temiz veri). Veriyi sıfırlamak için DevTools → Application → Local Storage → `mentria:` ile başlayan anahtarları sil.
2. `/register?code=KUZEY-Y3T9` → Deniz Arslan, `deniz.arslan@kuzeyakademi.test`, en az 8 karakter şifre → onboarding'i tamamla.
3. Mentor Bul → Elif Şahin → Mentorluk Talep Et (en az 50 karakter).
4. Çıkış → Elif (`elif.sahin@kuzeyakademi.test` / `mentria123`) → Gelen Talepler → Kabul Et → Müsaitliğim → bugünden sonraki bir güne aralık ekle.
5. Çıkış → Deniz → Randevu Al → eklenen saatlerden birini seç → Randevuyu oluştur.
6. Görüşme notu, görüşme saati geldikten sonra girilebilir. Beklemeden denemek için Elif'in Görüşmelerim sayfasındaki geçmiş tarihli "Not bekliyor" görüşmelerinden biri kullanılabilir.
7. Elif → Hedefler → Mentee: Deniz Arslan → Yeni hedef → 2 adım ekle.
8. Deniz → Hedeflerim → bir adımda Tamamladım → Elif → Ana Sayfa → Onayla → iki tarafın ana sayfasında ilerleme %50.
9. Her adımda DevTools → Console'da kırmızı / sarı mesaj olmamalı.
