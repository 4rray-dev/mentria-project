import { createCrudService } from './db.js'
import { uploadImageIfNeeded } from './media.js'

// Profil kaydını Supabase Auth oluşturur (davetle kayıt · supabase/schema.sql → handle_new_user)
const profiles = createCrudService('profiles')

export const getProfiles = profiles.list
export const getProfileById = profiles.getById

/** Profil günceller. Yeni fotoğraf seçildiyse (data URL) önce Storage'a yüklenir. */
export async function updateProfile(academyId, id, changes) {
  if (!('avatar_url' in changes)) return profiles.update(academyId, id, changes)
  const avatarUrl = await uploadImageIfNeeded(academyId, 'avatars', changes.avatar_url)
  return profiles.update(academyId, id, { ...changes, avatar_url: avatarUrl })
}

export const getMentors = (academyId, filters = {}) =>
  profiles.list(academyId, { ...filters, role: 'mentor' })
