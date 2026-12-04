// Rol kodları docs/veri-modeli.md'deki profiles.role değerleriyle aynıdır.
// Yetki kontrolü her zaman bu sabitlerle yapılır, metin olarak elle yazılmaz.
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ACADEMY_ADMIN: 'academy_admin',
  MENTOR: 'mentor',
  MENTEE: 'mentee',
}

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Süper Admin',
  [ROLES.ACADEMY_ADMIN]: 'Akademi Yöneticisi',
  [ROLES.MENTOR]: 'Mentor',
  [ROLES.MENTEE]: 'Mentee',
}

// Giriş sonrası her rolün düştüğü sayfa (docs/sayfa-haritasi.md · Bölüm 2)
const HOME_PATHS = {
  [ROLES.SUPER_ADMIN]: '/superadmin',
  [ROLES.ACADEMY_ADMIN]: '/admin',
  [ROLES.MENTOR]: '/mentor',
  [ROLES.MENTEE]: '/mentee',
}

export function getHomePath(role) {
  return HOME_PATHS[role] ?? '/'
}
