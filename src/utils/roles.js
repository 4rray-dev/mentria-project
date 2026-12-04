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

// Hangi rolün hangi adrese girebildiği — docs/sayfa-haritasi.md · Bölüm 5 (erişim matrisi).
// src/routes/index.jsx ile aynı kurallar; giriş sonrası "geldiğin sayfaya dön" kontrolü için kullanılır.
const { SUPER_ADMIN, ACADEMY_ADMIN, MENTOR, MENTEE } = ROLES
const ALL_ROLES = Object.values(ROLES)
const ACCESS_RULES = [
  { match: (path) => path === '/admin/reports', roles: [ACADEMY_ADMIN, SUPER_ADMIN] },
  { match: (path) => path === '/profile' || path === '/profile/edit', roles: [MENTOR, MENTEE] },
  { match: (path) => path.startsWith('/profile/'), roles: ALL_ROLES },
  { match: (path) => ['/notifications', '/settings'].includes(path), roles: ALL_ROLES },
  { match: (path) => ['/sessions', '/goals'].includes(path), roles: [MENTOR, MENTEE] },
  { match: (path) => path === '/mentee' || path.startsWith('/mentee/'), roles: [MENTEE] },
  { match: (path) => path === '/mentor' || path.startsWith('/mentor/'), roles: [MENTOR] },
  { match: (path) => path === '/admin' || path.startsWith('/admin/'), roles: [ACADEMY_ADMIN] },
  {
    match: (path) => path === '/superadmin' || path.startsWith('/superadmin/'),
    roles: [SUPER_ADMIN],
  },
]

/** Rol bu adrese girebilir mi? Tanımsız adresler için false. */
export function canAccessPath(role, pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const rule = ACCESS_RULES.find((item) => item.match(path))
  return Boolean(rule?.roles.includes(role))
}
