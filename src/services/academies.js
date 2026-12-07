import { createAcademyRecord, createCrudService, findAcrossAcademies } from './db.js'
import { uploadImageIfNeeded } from './media.js'

// Akademi kaydının academy_id değeri kendi id'sidir; kullanıcı yalnızca kendi akademisine erişir.
const academies = createCrudService('academies')

export const getAcademy = (academyId) => academies.getById(academyId, academyId)

/** Akademi günceller. Yeni logo seçildiyse (data URL) önce Storage'a yüklenir. */
export async function updateAcademy(academyId, changes) {
  if (!('logo_url' in changes)) return academies.update(academyId, academyId, changes)
  const logoUrl = await uploadImageIfNeeded(academyId, 'logos', changes.logo_url)
  return academies.update(academyId, academyId, { ...changes, logo_url: logoUrl })
}

// Süper admin paneli (FE-32): tüm akademiler ve yeni akademi
export const getAllAcademies = () => findAcrossAcademies('academies')

/** Yeni akademi. Logo, akademinin klasörüne yüklenebilmesi için kayıt oluştuktan sonra eklenir. */
export async function createAcademy({ logo_url: logoUrl, ...data }) {
  const academy = await createAcademyRecord({ ...data, logo_url: null })
  if (!logoUrl) return academy
  return updateAcademy(academy.id, { logo_url: logoUrl })
}
