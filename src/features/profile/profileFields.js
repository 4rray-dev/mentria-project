// Profil sayfaları (görüntüleme + düzenleme) için ortak sabitler ve doğrulama.

// mentee_details.level değerleri → ekranda görünen etiket
export const LEVELS = [
  { value: 'beginner', label: 'Başlangıç' },
  { value: 'intermediate', label: 'Orta' },
  { value: 'advanced', label: 'İleri' },
]

export const levelLabel = (value) => LEVELS.find((level) => level.value === value)?.label ?? ''

export const MAX_TAGS = 8
export const MAX_TAG_LENGTH = 30
export const MAX_NAME_LENGTH = 50
export const MAX_BIO_LENGTH = 500
export const MAX_TEXT_LENGTH = 80 // ünvan, şirket
export const MAX_CAREER_GOAL_LENGTH = 300
export const MAX_EXPERIENCE_YEARS = 50
export const MAX_MENTEES_LIMIT = 20

// Sosyal bağlantılar: yalnızca ilgili sitenin adresi kabul edilir
export const SOCIAL_SITES = {
  linkedin: {
    label: 'LinkedIn',
    host: 'linkedin.com',
    example: 'https://www.linkedin.com/in/kullanici',
  },
  github: { label: 'GitHub', host: 'github.com', example: 'https://github.com/kullanici' },
}

/**
 * "linkedin.com/in/ali" gibi protokolsüz yazımı da kabul eder ve tam adrese çevirir.
 * Boşsa null, geçersizse undefined döner.
 */
export function normalizeSocialUrl(value, site) {
  const text = value.trim()
  if (!text) return null
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
    const host = url.hostname.toLowerCase()
    const { host: siteHost } = SOCIAL_SITES[site]
    const isSite = host === siteHost || host.endsWith(`.${siteHost}`)
    if (!isSite || url.pathname.length <= 1) return undefined
    url.protocol = 'https:'
    return url.toString()
  } catch {
    return undefined
  }
}

/** Sosyal bağlantı alanının hata mesajı (boş veya geçerliyse undefined) */
export function validateSocialUrl(value, site) {
  if (normalizeSocialUrl(value, site) !== undefined) return undefined
  const { label, example } = SOCIAL_SITES[site]
  return `Geçerli bir ${label} profil adresi gir (ör. ${example}).`
}

/** Tam sayı alanı: boşsa / tam sayı değilse / aralık dışındaysa hata mesajı */
export function validateWholeNumber(value, { min, max, emptyMessage }) {
  const text = String(value).trim()
  if (!text) return emptyMessage
  if (!/^\d+$/.test(text)) return 'Tam sayı gir.'
  const number = Number(text)
  if (number < min || number > max) return `${min} ile ${max} arasında bir sayı gir.`
  return undefined
}
