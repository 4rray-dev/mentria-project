// Supabase istemcisi: uygulamanın tek veri ve kimlik bağlantısı.
// Adres ve anahtar .env.local'dan (yerelde) ya da GitHub Secrets'tan (canlı build) gelir.
// Publishable key tarayıcıda görünmesi güvenli olan anahtardır; erişimi veritabanındaki RLS kuralları sınırlar.

import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(url && key)

if (!isSupabaseConfigured) {
  console.error(
    'Supabase ayarları eksik: VITE_SUPABASE_URL ve VITE_SUPABASE_PUBLISHABLE_KEY tanımlanmalı (.env.example).',
  )
}

export const supabase = createClient(url || 'http://localhost:54321', key || 'eksik-anahtar', {
  auth: {
    // Oturum (erişim ve yenileme jetonu) tarayıcıda bu anahtarla saklanır
    storageKey: 'mentria:auth',
    persistSession: true,
    autoRefreshToken: true,
    // Şifre sıfırlama bağlantısındaki oturum bilgisini adresten okur
    detectSessionInUrl: true,
  },
})
