// Davet oluşturma kuralları: tekli davet (InviteModal) ve toplu davet (BulkInvite) birlikte kullanır.
// Davet kodu kayıt sayfasında (/register?code=...) kullanılır; kayıt olunca davet silinir (services/auth.js).

import { toast } from '../../hooks/useToast.js'
import { callRpc } from '../../services/db.js'
import { createInvitation, getInvitations } from '../../services/invitations.js'
import { ROLES } from '../../utils/roles.js'
import { isValidEmail } from '../../utils/validation.js'

export const INVITABLE_ROLES = [ROLES.MENTEE, ROLES.MENTOR]

// Karışabilecek karakterler (0/O, 1/I) yok
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const TURKISH_TO_ASCII = { Ç: 'C', Ğ: 'G', İ: 'I', I: 'I', Ö: 'O', Ş: 'S', Ü: 'U' }
const HEADER_WORDS = new Set(['email', 'e-mail', 'eposta', 'e-posta', 'mail', 'rol', 'role'])

export const normalizeEmail = (email = '') => email.trim().toLowerCase()

/**
 * E-postaların tüm akademilerdeki durumu: hesabı ya da bekleyen daveti var mı.
 * Diğer akademilerin verisi RLS ile gizli olduğu için veritabanı fonksiyonu kullanılır
 * (yalnızca akademi yöneticisi ve süper admin çağırabilir · supabase/schema.sql).
 * Dönen: [{ email, has_account, has_invitation }]
 */
async function checkEmails(emails) {
  if (emails.length === 0) return []
  return callRpc('check_invite_emails', { p_emails: emails })
}

export const buildInviteLink = (code) =>
  `${window.location.origin}/register?code=${encodeURIComponent(code)}`

/** "Kuzey Yazılım Akademisi" → "KUZEY" (KUZEY-Y3T9 biçimindeki kodlar için) */
function codePrefix(academyName = '') {
  const firstWord = academyName.trim().split(/\s+/)[0] ?? ''
  const ascii = firstWord
    .toLocaleUpperCase('tr')
    .replace(/[ÇĞİIÖŞÜ]/g, (char) => TURKISH_TO_ASCII[char])
    .replace(/[^A-Z]/g, '')
  return ascii.slice(0, 8) || 'MENTRIA'
}

function randomCodePart(length = 4) {
  const values = crypto.getRandomValues(new Uint32Array(length))
  return Array.from(values, (value) => CODE_ALPHABET[value % CODE_ALPHABET.length]).join('')
}

// Kod tüm akademilerde benzersiz olmalı (kayıtta akademi koddan bulunur; veritabanı da tekrarı reddeder).
// Önek akademi adından geldiği için çakışma yalnızca aynı akademinin kodlarıyla olabilir.
function codeGenerator(academyName, academyInvitations) {
  const usedCodes = new Set(academyInvitations.map((invitation) => invitation.code))
  const prefix = codePrefix(academyName)
  return () => {
    let code
    do code = `${prefix}-${randomCodePart()}`
    while (usedCodes.has(code))
    usedCodes.add(code)
    return code
  }
}

function toRole(cell) {
  const value = cell.trim().toLocaleLowerCase('tr')
  return INVITABLE_ROLES.includes(value) ? value : null
}

/**
 * Yapıştırılan metni veya CSV içeriğini davet satırlarına çevirir.
 * - "a@x.com, b@y.com" ya da alt alta e-postalar → her biri ayrı davet, rol: defaultRole
 * - CSV satırı "e-posta,rol" (ör. ayse@x.com,mentor) → o satırın rolü kullanılır
 * - Başlık satırı (email, rol...) atlanır
 * Dönen: [{ raw, email, role }]
 */
export function parseInviteInput(text, defaultRole) {
  const entries = []
  for (const line of text.split(/\r?\n/)) {
    const cells = line
      .split(/[,;\t]/)
      .map((cell) => cell.trim().replace(/^"|"$/g, ''))
      .filter(Boolean)
      .filter((cell) => !HEADER_WORDS.has(cell.toLocaleLowerCase('tr')))
    if (cells.length === 0) continue

    const roleCell = cells.find((cell) => toRole(cell))
    if (roleCell) {
      // Rol sütunu olan CSV satırı: tek davet
      const emailCell = cells.find((cell) => cell !== roleCell) ?? ''
      entries.push({ raw: emailCell, email: normalizeEmail(emailCell), role: toRole(roleCell) })
    } else {
      // Düz liste: satırdaki her hücre ayrı e-posta (boşlukla ayrılmışları da böl)
      for (const cell of cells.flatMap((item) => item.split(/\s+/)).filter(Boolean)) {
        entries.push({ raw: cell, email: normalizeEmail(cell), role: defaultRole })
      }
    }
  }
  return entries
}

/**
 * Davetleri kontrol edip oluşturur. Kurallar kayıt kurallarıyla aynı (services/auth.js → signUp):
 * e-posta tüm akademilerde benzersiz olmalı.
 * Dönen: { created: [{ email, role, code }], invalid: [raw], skipped: [{ email, reason }] }
 */
export async function createInvites({ academyId, academyName, entries }) {
  const created = []
  const invalid = []
  const skipped = []
  const seen = new Set()

  const validEmails = entries.map((entry) => entry.email).filter(isValidEmail)
  const [statuses, academyInvitations] = await Promise.all([
    checkEmails(validEmails),
    getInvitations(academyId),
  ])
  const userEmails = new Set(statuses.filter((item) => item.has_account).map((item) => item.email))
  const pendingEmails = new Set(
    statuses.filter((item) => item.has_invitation).map((item) => item.email),
  )

  const newCode = codeGenerator(academyName, academyInvitations)

  const toCreate = []
  for (const { raw, email, role } of entries) {
    if (!isValidEmail(email) || !INVITABLE_ROLES.includes(role)) {
      invalid.push(raw || email)
    } else if (seen.has(email)) {
      skipped.push({ email, reason: 'Listede birden fazla kez var' })
    } else if (userEmails.has(email)) {
      skipped.push({ email, reason: 'Bu e-postayla zaten bir hesap var' })
    } else if (pendingEmails.has(email)) {
      skipped.push({ email, reason: 'Bekleyen bir daveti var' })
    } else {
      toCreate.push({ email, role, code: newCode() })
    }
    seen.add(email)
  }

  const results = await Promise.all(toCreate.map((invite) => createInvitation(academyId, invite)))
  for (const invitation of results) {
    created.push({ email: invitation.email, role: invitation.role, code: invitation.code })
  }

  return { created, invalid, skipped }
}

/**
 * Akademi yöneticisi davetinin e-postasını kontrol eder (süper admin · FE-32).
 * Kayıt kurallarıyla aynı: geçerli olmalı, hiçbir akademide hesabı ya da bekleyen daveti olmamalı.
 * Sorun varsa Türkçe mesajlı Error fırlatır; yoksa küçük harfe çevrilmiş e-postayı döner.
 */
export async function checkAdminInviteEmail(email) {
  const normalized = normalizeEmail(email)
  if (!isValidEmail(normalized)) {
    throw new Error('Geçerli bir e-posta adresi gir (ör. ad@ornek.com).')
  }

  const [status] = await checkEmails([normalized])
  if (status?.has_account) throw new Error('Bu e-postayla zaten bir hesap var.')
  if (status?.has_invitation) throw new Error('Bu e-postanın bekleyen bir daveti var.')
  return normalized
}

/**
 * Akademi yöneticisi daveti oluşturur. Kayıt sayfasında bu kodla kayıt olan kişi
 * o akademinin yöneticisi olur (rol ve akademi davetten gelir · services/auth.js → signUp).
 * Dönen: davet kaydı { email, role, code, ... }
 */
export async function createAdminInvite({ academyId, academyName, email }) {
  const normalized = await checkAdminInviteEmail(email)
  const code = codeGenerator(academyName, await getInvitations(academyId))()
  return createInvitation(academyId, { email: normalized, role: ROLES.ACADEMY_ADMIN, code })
}

export async function copyText(text, successMessage = 'Kopyalandı') {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(successMessage)
  } catch {
    toast.error('Kopyalanamadı. Metni seçip elle kopyalayabilirsin.')
  }
}
