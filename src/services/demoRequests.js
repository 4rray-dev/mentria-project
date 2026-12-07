// Tanıtım sayfasındaki demo talepleri (FE-23).
// Akademiye bağlı değildir: talebi henüz MENTRIA kullanmayan bir kurum gönderir.
// RLS: herkes ekleyebilir, yalnızca süper admin okuyabilir (supabase/schema.sql).
import { unwrapResult } from './db.js'
import { supabase } from './supabase.js'

export async function createDemoRequest(data) {
  // Ekleyen kişi kaydı geri okuyamaz; bu yüzden sonuç istenmez
  unwrapResult(await supabase.from('demo_requests').insert(data))
  return data
}
