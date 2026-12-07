// Kimlik doğrulama servisi (Supabase Auth).
// Şifreleri ve oturum jetonlarını Supabase saklar. Uygulama oturumu { user: profil, academy } olarak
// ayrıca önbelleğe alınır ('mentria:session'); böylece sayfa yenilenince kullanıcı anında görünür,
// ardından AuthContext oturumu Supabase'den doğrular (refreshSession).

import { getAcademy } from './academies.js'
import { callRpc, normalizeRow, unwrapResult } from './db.js'
import { supabase } from './supabase.js'
import { ROLES } from '../utils/roles.js'
import { readJSON, writeJSON } from '../utils/storage.js'

const SESSION_KEY = 'session'
const AUTH_TOKEN_KEY = 'auth' // supabase.js → storageKey: 'mentria:auth'
const MIN_PASSWORD_LENGTH = 8
const INACTIVE = 'inactive' // academies.status, profiles.status
const ACADEMY_INACTIVE_MESSAGE = 'Akademin pasif durumda. Platform yöneticisiyle iletişime geç.'
const USER_INACTIVE_MESSAGE = 'Hesabın pasif durumda. Akademi yöneticinle iletişime geç.'
const NETWORK_MESSAGE = 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.'

// Demo hesaplar (supabase/seed.sql). Geliştirme modundaki giriş butonları ve rol değiştirici kullanır.
const DEMO_PASSWORD = 'mentria123'
export const DEMO_ACCOUNTS = [
  { role: ROLES.MENTEE, email: 'ece.polat@kuzeyakademi.test' },
  { role: ROLES.MENTOR, email: 'elif.sahin@kuzeyakademi.test' },
  { role: ROLES.ACADEMY_ADMIN, email: 'yonetici@kuzeyakademi.test' },
  { role: ROLES.SUPER_ADMIN, email: 'admin@mentria.test' },
]

/** Demo hesabın şifresi (demo hesap değilse null) */
export function getDemoPassword(email) {
  const normalized = normalizeEmail(email)
  return DEMO_ACCOUNTS.some((account) => account.email === normalized) ? DEMO_PASSWORD : null
}

/* ---------- Yardımcılar ---------- */

const normalizeEmail = (email = '') => email.trim().toLowerCase()

// Supabase Auth hata mesajlarını Türkçeye çevirir
function authError(error, fallback) {
  const message = error?.message ?? ''
  const code = error?.code ?? ''
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(message)) {
    return new Error('E-posta veya şifre hatalı.')
  }
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(message)) {
    return new Error('E-posta adresin henüz doğrulanmadı. Gelen kutundaki bağlantıya tıkla.')
  }
  if (code === 'user_already_exists' || /already registered|already exists/i.test(message)) {
    return new Error('Bu e-posta ile zaten bir hesap var.')
  }
  if (code === 'same_password' || /different from the old password/i.test(message)) {
    return new Error('Yeni şifren eskisinden farklı olmalı.')
  }
  if (code === 'weak_password' || /password should/i.test(message)) {
    return new Error(
      `Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı ve tahmin edilmesi zor olmalı.`,
    )
  }
  if (
    code === 'over_email_send_rate_limit' ||
    code === 'over_request_rate_limit' ||
    /rate limit/i.test(message)
  ) {
    return new Error('Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.')
  }
  if (error?.name === 'AuthRetryableFetchError' || /fetch|network/i.test(message)) {
    return new Error(NETWORK_MESSAGE)
  }
  return new Error(fallback)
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

async function getOwnProfile(userId) {
  const result = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  return normalizeRow(unwrapResult(result))
}

const clearCachedSession = () => writeJSON(SESSION_KEY, null)

const PROFILE_MISSING_MESSAGE = 'Bu hesaba ait profil bulunamadı.'
// startSession bu mesajlarla oturumu kapatır
const SESSION_END_MESSAGES = new Set([
  PROFILE_MISSING_MESSAGE,
  USER_INACTIVE_MESSAGE,
  ACADEMY_INACTIVE_MESSAGE,
])

/**
 * Giriş yapmış Supabase kullanıcısının profilini ve akademisini yükler, oturumu önbelleğe alır.
 * Profil yoksa ya da hesap / akademi pasifse oturum kapatılır ve Türkçe mesajlı Error fırlatılır.
 */
async function startSession(userId) {
  const profile = await getOwnProfile(userId)
  if (!profile) {
    await signOut()
    throw new Error(PROFILE_MISSING_MESSAGE)
  }
  if (profile.status === INACTIVE) {
    await signOut()
    throw new Error(USER_INACTIVE_MESSAGE)
  }
  const academy = await getAcademy(profile.academy_id)
  if (isBlockedByAcademy(profile.role, academy)) {
    await signOut()
    throw new Error(ACADEMY_INACTIVE_MESSAGE)
  }
  const session = { user: profile, academy: academy ? toSessionAcademy(academy) : null }
  writeJSON(SESSION_KEY, session)
  return session
}

/* ---------- Dışa açık fonksiyonlar ---------- */

/**
 * Sayfa açılırken önbellekteki oturumu okur (yoksa null). Senkron çalışır, böylece yenilemede
 * oturum anında gelir. Supabase oturum jetonu yoksa önbellek geçersiz sayılır.
 */
export function getStoredSession() {
  const session = readJSON(SESSION_KEY)
  if (!session?.user || readJSON(AUTH_TOKEN_KEY) === null) return null
  return session
}

/**
 * E-posta ve şifreyle giriş.
 * Başarılıysa { user, academy } döner, başarısızsa Türkçe mesajlı Error fırlatır.
 */
export async function signInWithPassword({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password,
  })
  if (error) throw authError(error, 'Giriş yapılamadı. Lütfen tekrar dene.')
  return startSession(data.user.id)
}

/**
 * Davet koduyla kayıt. Rol ve akademi davetten gelir.
 * Profil, Supabase'de kullanıcı oluşunca veritabanında oluşturulur ve davet silinir
 * (supabase/schema.sql → handle_new_user).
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

  // Anlaşılır hata mesajları için davet önceden kontrol edilir; asıl kontrol veritabanında yapılır
  const invitation = await callRpc('get_invitation_by_code', { p_code: code }).catch(() => {
    throw new Error(NETWORK_MESSAGE)
  })
  if (!invitation) throw new Error('Davet kodu geçersiz veya kullanılmış.')
  if (invitation.email && normalizeEmail(invitation.email) !== normalized) {
    throw new Error('Bu davet farklı bir e-posta adresine gönderilmiş.')
  }
  if (!invitation.academy_active) {
    throw new Error('Bu davetin akademisi pasif durumda. Platform yöneticisiyle iletişime geç.')
  }

  const { data, error } = await supabase.auth.signUp({
    email: normalized,
    password,
    options: {
      data: {
        invite_code: code.trim().toUpperCase(),
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      },
    },
  })
  if (error) throw authError(error, 'Kayıt tamamlanamadı. Davet kodunu kontrol edip tekrar dene.')
  // Supabase'de e-posta doğrulaması açıksa oturum hemen açılmaz
  if (!data.session) {
    throw new Error(
      'Hesabın oluşturuldu. E-postana gelen bağlantıyla doğruladıktan sonra giriş yap.',
    )
  }
  return startSession(data.user.id)
}

/** Profil düzenlenince oturumdaki kullanıcı bilgisini günceller (ad, fotoğraf vb.). */
export function updateSessionUser(user) {
  const session = readJSON(SESSION_KEY)
  if (!session?.user) return null
  const next = { ...session, user }
  writeJSON(SESSION_KEY, next)
  return next
}

/** Akademi ayarları kaydedilince oturumdaki akademi bilgisini günceller (logo, renk, ad · FE-32). */
export function updateSessionAcademy(academy) {
  const session = readJSON(SESSION_KEY)
  if (!session?.user) return null
  const next = { ...session, academy: toSessionAcademy(academy) }
  writeJSON(SESSION_KEY, next)
  return next
}

/**
 * Önbellekteki oturumu Supabase'den doğrular ve akademi bilgisini yeniler (uygulama açılışında · AuthContext).
 * Supabase oturumu yoksa, hesap ya da akademi pasifleştirildiyse oturum kapanır (akademi kuralı süper admin hariç).
 * Dönen: { session (yoksa null), blocked: akademi pasif olduğu için mi kapandı }
 */
export async function refreshSession() {
  const cached = readJSON(SESSION_KEY)
  const { data } = await supabase.auth.getSession()
  if (!data.session || !cached?.user) {
    clearCachedSession()
    return { session: null, blocked: false }
  }
  try {
    const next = await startSession(data.session.user.id)
    return { session: next, blocked: false }
  } catch (error) {
    // Hesap / akademi pasif ya da profil yok: oturum kapandı. Diğer hatalar (bağlantı) yukarı iletilir,
    // kayıtlı oturumla devam edilir.
    if (!SESSION_END_MESSAGES.has(error.message)) throw error
    return { session: null, blocked: error.message === ACADEMY_INACTIVE_MESSAGE }
  }
}

/**
 * Şifre değiştirme (Ayarlar · FE-29). Mevcut şifre yeniden girişle doğrulanır, sonra yenisi kaydedilir.
 */
export async function updatePassword({ email, currentPassword, newPassword }) {
  if (!newPassword || newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı.`)
  }
  const check = await supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password: currentPassword,
  })
  if (check.error) {
    const error = authError(check.error, 'Mevcut şifren doğrulanamadı.')
    throw error.message === 'E-posta veya şifre hatalı.'
      ? new Error('Mevcut şifren hatalı.')
      : error
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw authError(error, 'Şifren değiştirilemedi. Lütfen tekrar dene.')
}

/** Oturumu kapatır (yalnızca bu tarayıcıda). */
export async function signOut() {
  clearCachedSession()
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
}

/**
 * Davet kodunu kayıt formunda önceden kontrol eder.
 * Geçerliyse { role, academyName, email } döner, değilse (ya da sunucuya ulaşılamazsa) null.
 */
export async function getInvitationByCode(code) {
  const normalized = code?.trim().toUpperCase()
  if (!normalized) return null
  try {
    const invitation = await callRpc('get_invitation_by_code', { p_code: normalized })
    if (!invitation) return null
    return {
      role: invitation.role,
      academyName: invitation.academy_name ?? '',
      email: invitation.email ?? '',
    }
  } catch {
    return null
  }
}

/**
 * Şifre sıfırlama bağlantısı gönderir. Bağlantı /reset-password sayfasını açar.
 * Güvenlik gereği hesap olsun olmasın aynı sonucu döner; böylece formdan hangi e-postaların
 * kayıtlı olduğu öğrenilemez.
 */
export async function resetPasswordForEmail(email) {
  const normalized = normalizeEmail(email)
  if (!normalized) throw new Error('E-posta adresini gir.')
  const { error } = await supabase.auth.resetPasswordForEmail(normalized, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) {
    const mapped = authError(error, '')
    // Hesabın olup olmadığını belli eden hatalar gösterilmez
    if (mapped.message) throw mapped
  }
  return { sent: true }
}

/**
 * Şifre sıfırlama bağlantısıyla gelen kullanıcı için oturum var mı (/reset-password sayfası).
 * Bağlantıdaki jeton sayfa açılırken Supabase tarafından okunur (supabase.js → detectSessionInUrl).
 */
export async function hasRecoverySession() {
  const { data } = await supabase.auth.getSession()
  return Boolean(data.session)
}

/** Sıfırlama bağlantısıyla gelen kullanıcının yeni şifresini kaydeder ve oturumu kapatır. */
export async function completePasswordReset(newPassword) {
  if (!newPassword || newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı.`)
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw authError(error, 'Şifren kaydedilemedi. Bağlantının süresi dolmuş olabilir.')
  await signOut()
}

/** Supabase oturumu başka bir yerden kapanınca (jeton süresi, başka sekme) haber verir. Dönen: aboneliği bitiren fonksiyon */
export function onSignedOut(callback) {
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') {
      clearCachedSession()
      callback()
    }
  })
  return () => data.subscription.unsubscribe()
}
