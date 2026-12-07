# Supabase kurulumu

MENTRIA'nın verisi, girişi ve dosyaları Supabase'in ücretsiz planında çalışır. Site yine GitHub Pages'te (mentria.4rray.dev) kalır; Supabase yalnızca backend'dir.

Kurulum bir kez yapılır, yaklaşık 15 dakika sürer. Adımları sırayla izle.

## 1. Proje aç

1. [supabase.com](https://supabase.com) → **Start your project** → **Continue with GitHub**.
2. Organizasyon oluşturmanı isterse plan olarak **Free** seç.
3. **New project**:
   - Name: `mentria`
   - Database Password: **Generate a password** → şifreyi bir yere kaydet (uygulama kullanmıyor ama ileride gerekebilir).
   - Region: **Central EU (Frankfurt)** (Türkiye'ye en yakın).
4. **Create new project** → proje hazırlanana kadar 1–2 dakika bekle.

## 2. Veritabanını kur

1. Sol menü → **SQL Editor** → **New query**.
2. Repodaki `supabase/schema.sql` dosyasının tamamını kopyala, editöre yapıştır, **Run**.
   - "destructive operation" uyarısı çıkarsa onayla. Dosya, tablolar varsa önce siler; ilk kurulumda silinecek bir şey yok.
   - Altta `Success. No rows returned` görmelisin.
3. Yeni bir query aç, `supabase/seed.sql` dosyasını yapıştır, **Run**. Demo akademileri, 24 hesap ve üç aylık geçmiş yüklenir.
4. Kontrol: sol menü → **Table Editor** → `profiles` tablosunda 24 satır olmalı.

`schema.sql`'i bir daha çalıştırma: tüm veriyi siler. Demoyu sıfırlamak için yalnızca `seed.sql` çalıştırılır.

## 3. Giriş ayarları

Sol menü → **Authentication**:

1. **Sign In / Providers** → **Email**:
   - **Enable Email provider**: açık
   - **Confirm email**: **kapalı** (kayıt olan hemen giriş yapar)
   - **Save**
2. Aynı sayfada **Allow new users to sign up**: açık (davetle kayıt bunu kullanır; davet kodu olmadan kaydolan birinin profili oluşmaz, uygulamaya giremez ve hiçbir veriyi göremez).
3. **URL Configuration**:
   - Site URL: `https://mentria.4rray.dev`
   - Redirect URLs → **Add URL**, iki adres ekle:
     - `https://mentria.4rray.dev/reset-password`
     - `http://localhost:5173/reset-password`

## 4. Anahtarları al

1. Sol menü → **Project Settings** → **API Keys**.
2. **Publishable key** (`sb_publishable_…` ile başlar) değerini kopyala. Yoksa **Create new API keys** butonuna bas.
3. Proje adresi: üstteki **Connect** butonu ya da **Project Settings → Data API** → `https://<proje-kimliği>.supabase.co`.

**Secret key**'i (`sb_secret_…`) hiçbir yere yazma; uygulama onu kullanmaz.

## 5. Yerelde çalıştır

1. Proje klasöründe `.env.example` dosyasını kopyalayıp adını `.env.local` yap.
2. İçine iki değeri yaz:

   ```
   VITE_SUPABASE_URL=https://<proje-kimliği>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

3. `npm ci`, sonra `npm run dev`. Çalışan sunucu varsa kapatıp yeniden başlat (`.env.local` yalnızca açılışta okunur).
4. `http://localhost:5173/login` → `yonetici@kuzeyakademi.test` / `mentria123` ile giriş yap.

Takım arkadaşları da aynı `.env.local` dosyasını oluşturur. Değerleri GitHub'a değil, mesajla paylaşın.

## 6. Canlı site için GitHub'a ekle

1. Repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
2. İki secret ekle:
   - Name `VITE_SUPABASE_URL`, value: proje adresi
   - Name `VITE_SUPABASE_PUBLISHABLE_KEY`, value: publishable key
3. Bir sonraki `main` deploy'unda site Supabase'e bağlanır. Hemen denemek için **Actions → Deploy → Run workflow**.

## Bilmen gerekenler

- **Duraklatma:** Ücretsiz projeler bir hafta hiç kullanılmazsa duraklatılır. Önce uyarı e-postası gelir; Supabase panelini açmak yeterli. Duraklamışsa panelde **Restore project**'e bas. Sunumdan bir gün önce siteye girip kontrol et.
- **E-posta:** Supabase'in hazır e-posta servisi yalnızca Supabase organizasyonunun üyelerine e-posta gönderir ve saatte birkaç e-postayla sınırlıdır. Bu yüzden "Şifremi unuttum" e-postası sadece ekip üyelerinin adreslerine gelir. Herkese gitmesi için ücretsiz bir SMTP servisi (Brevo, Resend vb.) **Authentication → Emails → SMTP Settings** bölümüne eklenebilir; demo için gerekmez.
- **Davet e-postası yok:** Davetler kod ya da link olarak kopyalanıp kişiye iletilir (önceki davranışla aynı).
- **Demoyu sıfırlama:** SQL Editor'de `supabase/seed.sql` dosyasını yeniden çalıştır. Kuzey ve Ege akademileri, demo hesaplar ve geçmiş baştan yüklenir, tarihler o haftaya kaydırılır.
- **Provada oluşturulan akademiyi silme:** SQL Editor'de (ad kendi akademinin adı olsun):

  ```sql
  delete from auth.users where id in (
    select p.id from public.profiles p join public.academies a on a.id = p.academy_id
    where a.name = 'Anka Teknoloji Akademisi'
  );
  delete from public.academies where name = 'Anka Teknoloji Akademisi';
  ```

- **Yeni süper admin:** Süper admin davetle oluşturulamaz. Gerekirse önce **Authentication → Users → Add user** ile kullanıcı ekle (Auto Confirm açık), sonra SQL Editor'de:

  ```sql
  insert into public.profiles (id, academy_id, role, first_name, last_name, email)
  select id, (select id from public.academies order by created_at limit 1),
         'super_admin', 'Ad', 'Soyad', email
  from auth.users where email = 'eposta@ornek.com';
  ```
