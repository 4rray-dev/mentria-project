// Resim yükleme (Supabase Storage · 'media' kovası).
// Profil fotoğrafı ve akademi logosu formda küçültülmüş data URL olarak tutulur; kaydedilirken
// buraya yüklenir ve kayda herkese açık adresi yazılır. Dosya yolu: <akademi id>/<klasör>/<dosya>
// (RLS: kullanıcı yalnızca kendi akademisinin klasörüne yazabilir · supabase/schema.sql).

import { supabase } from './supabase.js'

const BUCKET = 'media'
const EXTENSIONS = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' }

const isDataUrl = (value) => typeof value === 'string' && value.startsWith('data:')

/**
 * Değer data URL ise resmi yükler ve adresini döndürür; değilse (adres ya da null) aynen döndürür.
 * folder: 'avatars' | 'logos'
 */
export async function uploadImageIfNeeded(academyId, folder, value) {
  if (!isDataUrl(value)) return value
  const blob = await (await fetch(value)).blob()
  const extension = EXTENSIONS[blob.type] ?? 'webp'
  const path = `${academyId}/${folder}/${crypto.randomUUID()}.${extension}`
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (error) throw new Error('Resim yüklenemedi. Lütfen tekrar dene.')
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
