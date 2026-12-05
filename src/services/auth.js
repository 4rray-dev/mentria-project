// Kimlik doğrulama servisi (mock).
// Arayüz Supabase Auth'a benzer: signInWithPassword, signUp, signOut, getStoredSession.
// Supabase'e geçişte yalnızca bu dosyanın içi değişir; AuthContext ve sayfalar aynı kalır.
//
// ⚠️ Mock: hesaplar ve şifreler tarayıcının localStorage'ında düz metin tutulur.
// Gerçek ortamda şifreleri Supabase Auth saklar; bu dosya o zaman Supabase istemcisini çağırır.

import { DEFAULT_MAX_MENTEES } from '../features/academies/academyBranding.js'
import { getAcademy } from './academies.js'
import { findAcrossAcademies, simulateLatency } from './db.js'
import { deleteInvitation } from './invitations.js'
import { createMentorDetails } from './mentorDetails.js'
import { createProfile, getProfileById } from './profiles.js'
import { ROLES } from '../utils/roles.js'
import { readJSON, writeJSON } from '../utils/storage.js'

const ACCOUNTS_KEY = 'auth_users' // davetle kayıt olan kullanıcılar (Supabase'de auth.users)
const SESSION_KEY = 'session'
const DEMO_PASSWORDS_KEY = 'demo_passwords' // Ayarlar'dan değiştirilen demo hesap şifreleri
const MIN_PASSWORD_LENGTH = 8
const INACTIVE = 'inactive' // academies.status
const ACADEMY_INACTIVE_MESSAGE = 'Akademin pasif durumda. Platform yöneticisiyle iletişime geç.'
const DEMO_PASSWORD = 'mentria123'

// Her rol için hazır demo hesaplar: geçici giriş ekranı, rol değiştirici ve README (FE-36) kullanır.
// Mentor, mentee ve akademi yöneticisi mock verideki gerçek profillerdir; süper admin ilk girişte oluşturulur.
export const DEMO_ACCOUNTS = [
  { role: ROLES.MENTEE, email: 'ece.polat@kuzeyakademi.test', password: DEMO_PASSWORD },
  { role: ROLES.MENTOR, email: 'elif.sahin@kuzeyakademi.test', password: DEMO_PASSWORD },
  { role: ROLES.ACADEMY_ADMIN, email: 'yonetici@kuzeyakademi.test', password: DEMO_PASSWORD },
  { role: ROLES.SUPER_ADMIN, email: 'admin@mentria.test', password: DEMO_PASSWORD },
]

// Mock veride süper admin profili yok (platform geneli çalışır); ilk girişte bu bilgilerle oluşturulur.
// Veri modeli gereği academy_id dolu olmalı.
const DEMO_PROFILE_SEEDS = {
  'admin@mentria.test': {
    academy_id: 'acd-01',
    role: ROLES.SUPER_ADMIN,
    first_name: 'Selin',
    last_name: 'Aydın',
  },
}

/* ---------- Yardımcılar ---------- */

const normalizeEmail = (email = '') => email.trim().toLowerCase()

const readAccounts = () => readJSON(ACCOUNTS_KEY) ?? []

const findDemoAccount = (email) => DEMO_ACCOUNTS.find((account) => account.email === email)

// Demo hesabın güncel şifresi: Ayarlar'dan değiştirildiyse yenisi, değilse varsayılan
const demoPasswordOf = (demo) => readJSON(DEMO_PASSWORDS_KEY)?.[demo.email] ?? demo.password

/**
 * Demo hesabın güncel şifresi (giriş ekranındaki demo butonları ve rol değiştirici kullanır).
 * Şifre Ayarlar'dan değiştirildiyse yenisini döner; demo hesap değilse null.
 */
export function getDemoPassword(email) {
  const demo = findDemoAccount(normalizeEmail(email))
  return demo ? demoPasswordOf(demo) : null
}

async function findProfileByEmail(email) {
  const [profile] = await findAcrossAcademies('profiles', { email })
  return profile ?? null
}

// Demo hesabın profilini bulur; süper admin ise ve yoksa oluşturur.
async function getOrCreateDemoProfile(email) {
  const existing = await findProfileByEmail(email)
  if (existing) return existing

  const seed = DEMO_PROFILE_SEEDS[email]
  if (!seed) return null

  const { academy_id: academyId, ...data } = seed
  return createProfile(academyId, { ...data, email })
}

// Oturumda tutulan akademi bilgisi: ad, marka (logo, renk) ve mentor varsayılan kontenjanı (FE-32)
function toSessionAcademy(academy) {
  return {
    id: academy.id,
    name: academy.name,
    logo_url: academy.logo_url ?? null,
    primary_color: academy.primary_color ?? null,
    default_max_mentees: academy.default_max_mentees ?? null,
  }
}

// Pasif akademinin kullanıcıları giriş yapamaz; süper admin platform geneli çalıştığı için etkilenmez
const isBlockedByAcademy = (role, academy) =>
  role !== ROLES.SUPER_ADMIN && academy?.status === INACTIVE

async function startSession(profile) {
  const academy = await getAcademy(profile.academy_id)
  if (isBlockedByAcademy(profile.role, academy)) throw new Error(ACADEMY_INACTIVE_MESSAGE)
  const session = {
    user: profile,
    academy: academy ? toSessionAcademy(academy) : null,
  }
  writeJSON(SESSION_KEY, session)
  return session
}

/* ---------- Dışa açık fonksiyonlar ---------- */

/** Sayfa açılırken kayıtlı oturumu okur (yoksa null). Senkron çalışır, böylece yenilemede oturum anında gelir. */
export function getStoredSession() {
  const session = readJSON(SESSION_KEY)
  return session?.user ? session : null
}

/**
 * E-posta ve şifreyle giriş.
 * Başarılıysa { user, academy } döner, başarısızsa Türkçe mesajlı Error fırlatır.
 */
export async function signInWithPassword({ email, password }) {
  const normalized = normalizeEmail(email)
  const demo = findDemoAccount(normalized)

  let profile

  if (demo) {
    if (password !== demoPasswordOf(demo)) throw new Error('E-posta veya şifre hatalı.')
    profile = await getOrCreateDemoProfile(normalized)
  } else {
    const account = readAccounts().find((item) => item.email === normalized)
    if (!account || account.password !== password) {
      throw new Error('E-posta veya şifre hatalı.')
    }
    profile = await getProfileById(account.academy_id, account.user_id)
  }

  if (!profile) throw new Error('Bu hesaba ait profil bulunamadı.')
  // Akademi yöneticisi pasifleştirdiyse giriş yapılamaz (FE-16 · Kullanıcılar sayfası)
  if (profile.status === 'inactive') {
    throw new Error('Hesabın pasif durumda. Akademi yöneticinle iletişime geç.')
  }
  return startSession(profile)
}

/**
 * Davet koduyla kayıt. Rol ve akademi davetten gelir.
 * data: { code, first_name, last_name, email, password }
 */
export async function signUp({
  code,
  first_name: firstName,
  last_name: lastName,
  email,
  password,
}) {
  const normalized = normalizeEmail(email)

  if (!code || !firstName?.trim() || !lastName?.trim() || !normalized || !password) {
    throw new Error('Lütfen tüm alanları doldur.')
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı.`)
  }

  const [invitation] = await findAcrossAcademies('invitations', {
    code: code.trim().toUpperCase(),
  })
  if (!invitation) throw new Error('Davet kodu geçersiz veya kullanılmış.')
  if (invitation.email && normalizeEmail(invitation.email) !== normalized) {
    throw new Error('Bu davet farklı bir e-posta adresine gönderilmiş.')
  }
  const academy = await getAcademy(invitation.academy_id)
  if (isBlockedByAcademy(invitation.role, academy)) {
    throw new Error('Bu davetin akademisi pasif durumda. Platform yöneticisiyle iletişime geç.')
  }

  const emailTaken =
    findDemoAccount(normalized) ||
    readAccounts().some((item) => item.email === normalized) ||
    (await findProfileByEmail(normalized))
  if (emailTaken) throw new Error('Bu e-posta ile zaten bir hesap var.')

  const profile = await createProfile(invitation.academy_id, {
    role: invitation.role,
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    email: normalized,
  })

  writeJSON(ACCOUNTS_KEY, [
    ...readAccounts(),
    { user_id: profile.id, academy_id: profile.academy_id, email: normalized, password },
  ])

  // Mentor kayıt olur olmaz eşleştirilebilsin: kontenjan akademinin varsayılanıyla başlar
  // (Akademi Ayarları · FE-32). Uzmanlık, unvan vb. mentor profilini doldurunca eklenir.
  if (profile.role === ROLES.MENTOR) {
    await createMentorDetails(profile.academy_id, {
      profile_id: profile.id,
      title: '',
      bio: '',
      expertise: [],
      experience_years: null,
      company: '',
      max_mentees: academy?.default_max_mentees ?? DEFAULT_MAX_MENTEES,
      session_duration_minutes: null,
      blocked_dates: [],
      meeting_url: null,
    })
  }

  // Davet tek kullanımlık: kullanılınca silinir (bekleyen davetler listesinden de düşer)
  await deleteInvitation(invitation.academy_id, invitation.id)

  return startSession(profile)
}

/**
 * Profil düzenlenince oturumdaki kullanıcı bilgisini günceller (ad, fotoğraf vb.).
 * Supabase'de oturum profil tablosundan ayrıdır; orada profil yeniden okunur.
 */
export function updateSessionUser(user) {
  const session = readJSON(SESSION_KEY)
  if (!session?.user) return null
  const next = { ...session, user }
  writeJSON(SESSION_KEY, next)
  return next
}

/**
 * Akademi ayarları kaydedilince oturumdaki akademi bilgisini günceller (logo, renk, ad · FE-32).
 */
export function updateSessionAcademy(academy) {
  const session = readJSON(SESSION_KEY)
  if (!session?.user) return null
  const next = { ...session, academy: toSessionAcademy(academy) }
  writeJSON(SESSION_KEY, next)
  return next
}

/**
 * Kayıtlı oturumun akademi bilgisini yeniler (uygulama açılışında · AuthContext).
 * Akademi düzenlendiyse yeni ad / logo / renk gelir. Akademi pasifleştirildiyse oturum kapanır
 * (süper admin hariç). Dönen: { session (yoksa null), blocked }
 */
export async function refreshSession() {
  const session = getStoredSession()
  if (!session) return { session: null, blocked: false }
  const academy = await getAcademy(session.user.academy_id)
  if (isBlockedByAcademy(session.user.role, academy)) {
    await signOut()
    return { session: null, blocked: true }
  }
  const next = { ...session, academy: academy ? toSessionAcademy(academy) : session.academy }
  writeJSON(SESSION_KEY, next)
  return { session: next, blocked: false }
}

/**
 * Şifre değiştirme (Ayarlar · FE-29). Mevcut şifre doğrulanır, yenisi kaydedilir.
 * Supabase'de: supabase.auth.updateUser({ password }) (mevcut şifre yeniden girişle doğrulanır).
 */
export async function updatePassword({ email, currentPassword, newPassword }) {
  await simulateLatency()
  const normalized = normalizeEmail(email)
  if (!newPassword || newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı.`)
  }

  const demo = findDemoAccount(normalized)
  if (demo) {
    if (currentPassword !== demoPasswordOf(demo)) throw new Error('Mevcut şifren hatalı.')
    writeJSON(DEMO_PASSWORDS_KEY, { ...readJSON(DEMO_PASSWORDS_KEY), [normalized]: newPassword })
    return
  }

  const accounts = readAccounts()
  const account = accounts.find((item) => item.email === normalized)
  if (!account || account.password !== currentPassword) throw new Error('Mevcut şifren hatalı.')
  writeJSON(
    ACCOUNTS_KEY,
    accounts.map((item) => (item === account ? { ...item, password: newPassword } : item)),
  )
}

/** Oturumu kapatır. */
export async function signOut() {
  writeJSON(SESSION_KEY, null)
}

/**
 * Davet kodunu kayıt formunda önceden kontrol eder.
 * Geçerliyse { role, academyName, email } döner, değilse null.
 */
export async function getInvitationByCode(code) {
  const normalized = code?.trim().toUpperCase()
  if (!normalized) return null
  const [invitation] = await findAcrossAcademies('invitations', { code: normalized })
  if (!invitation) return null
  const academy = await getAcademy(invitation.academy_id)
  return {
    role: invitation.role,
    academyName: academy?.name ?? '',
    email: invitation.email ?? '',
  }
}

/**
 * Şifre sıfırlama bağlantısı gönderir (Supabase: auth.resetPasswordForEmail).
 * ⚠️ Mock: e-posta gönderilmez. Güvenlik gereği hesap olsun olmasın aynı sonucu döner,
 * böylece formdan hangi e-postaların kayıtlı olduğu öğrenilemez.
 */
export async function resetPasswordForEmail(email) {
  if (!normalizeEmail(email)) throw new Error('E-posta adresini gir.')
  await new Promise((resolve) => setTimeout(resolve, 400))
  return { sent: true }
}
