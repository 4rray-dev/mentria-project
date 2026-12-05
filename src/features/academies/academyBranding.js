// Akademi ayarları: durum, varsayılanlar, doğrulama ve marka rengi hesapları.
// Süper admin (akademi oluştur / düzenle) ve akademi yöneticisi (Akademi Ayarları) aynı kuralları kullanır.

import { MAX_MENTEES_LIMIT } from '../profile/profileFields.js'

export const ACADEMY_STATUS = { ACTIVE: 'active', INACTIVE: 'inactive' }

// Alanı olmayan eski kayıtlar için varsayılanlar (mock veride bu alanlar yok)
export const DEFAULT_MAX_MENTEES = 5
export const MAX_ACADEMY_NAME_LENGTH = 60
export { MAX_MENTEES_LIMIT }

// index.css'teki varsayılan marka rengi ve iki yazı rengi (zemin rengine göre seçilir)
export const DEFAULT_BRAND_COLOR = '#c6f432'
const DARK_TEXT = '#111111'
const LIGHT_TEXT = '#ffffff'
const BLACK_TEXT = '#000000'
const MIN_TEXT_CONTRAST = 4.5

const HEX_PATTERN = /^#[0-9a-f]{6}$/i

export const isHexColor = (value) => HEX_PATTERN.test(value ?? '')

/** Akademi kaydını eksik alanları doldurarak okur. */
export function normalizeAcademy(academy) {
  return {
    ...academy,
    status:
      academy.status === ACADEMY_STATUS.INACTIVE ? ACADEMY_STATUS.INACTIVE : ACADEMY_STATUS.ACTIVE,
    logo_url: academy.logo_url ?? null,
    primary_color: isHexColor(academy.primary_color) ? academy.primary_color.toLowerCase() : null,
    default_max_mentees: academy.default_max_mentees ?? DEFAULT_MAX_MENTEES,
  }
}

/* ---------- Renk ---------- */

// WCAG göreli parlaklık (0 siyah – 1 beyaz)
export function relativeLuminance(hex) {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
  const [r, g, b] = channels.map((value) =>
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(hexA, hexB) {
  const [light, dark] = [relativeLuminance(hexA), relativeLuminance(hexB)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

/**
 * Marka rengi zeminine yazılacak renk: siyah ya da beyaz, hangisi okunaklıysa (WCAG AA 4.5:1).
 * Orta tonlarda ikisi de sınırın altında kalırsa tam siyah kullanılır (her renkte ≥ 4.58:1).
 */
export function onBrandColor(hex) {
  if (contrastRatio(hex, DARK_TEXT) >= MIN_TEXT_CONTRAST) return DARK_TEXT
  if (contrastRatio(hex, LIGHT_TEXT) >= MIN_TEXT_CONTRAST) return LIGHT_TEXT
  return BLACK_TEXT
}

// Koyu temada linkler marka renginde yazılır. Koyu zeminde (#161618) 4.5:1 okunurluk için
// marka renginin parlaklığı en az bu kadar olmalı; değilse linkler normal yazı renginde kalır.
const MIN_LINK_LUMINANCE_ON_DARK = 0.21
export const isReadableOnDark = (hex) => relativeLuminance(hex) >= MIN_LINK_LUMINANCE_ON_DARK

/* ---------- Form ---------- */

// Hata olunca odaklanılacak alanların id'leri (AcademyFields · focusFirstError)
export const ACADEMY_FIELD_IDS = {
  name: 'academy-name',
  primaryColor: 'academy-color',
  defaultMaxMentees: 'academy-capacity',
}

export function toAcademyFormValues(academy) {
  const normalized = normalizeAcademy(academy ?? {})
  return {
    name: normalized.name ?? '',
    logoUrl: normalized.logo_url,
    primaryColor: normalized.primary_color ?? DEFAULT_BRAND_COLOR,
    defaultMaxMentees: String(normalized.default_max_mentees),
  }
}

/** Form değerlerini kayda çevirir (akademi tablosundaki alan adları). */
export function toAcademyRecord(values) {
  return {
    name: values.name.trim(),
    logo_url: values.logoUrl ?? null,
    primary_color: values.primaryColor.toLowerCase(),
    default_max_mentees: Number(values.defaultMaxMentees),
  }
}

/** Hatalar: { name, primaryColor, defaultMaxMentees } (geçerliyse undefined) */
export function validateAcademyForm(values) {
  const name = values.name.trim()
  const capacity = values.defaultMaxMentees.trim()
  const capacityNumber = Number(capacity)

  return {
    name: !name
      ? 'Akademi adını gir.'
      : name.length < 2
        ? 'Akademi adı en az 2 karakter olmalı.'
        : name.length > MAX_ACADEMY_NAME_LENGTH
          ? `Akademi adı en fazla ${MAX_ACADEMY_NAME_LENGTH} karakter olabilir.`
          : undefined,
    primaryColor: isHexColor(values.primaryColor)
      ? undefined
      : 'Rengi #RRGGBB biçiminde gir (ör. #c6f432).',
    defaultMaxMentees: !capacity
      ? 'Varsayılan kontenjanı gir.'
      : !/^\d+$/.test(capacity) || capacityNumber < 1 || capacityNumber > MAX_MENTEES_LIMIT
        ? `1 ile ${MAX_MENTEES_LIMIT} arasında bir tam sayı gir.`
        : undefined,
  }
}

export const hasErrors = (errors) => Object.values(errors).some(Boolean)

const normalizeName = (name) => name.trim().toLocaleLowerCase('tr').replace(/\s+/g, ' ')

/** Aynı adda başka akademi var mı (büyük/küçük harf ve boşluk farkı yok sayılır) */
export const isNameTaken = (academies, name, exceptId) =>
  academies.some(
    (academy) => academy.id !== exceptId && normalizeName(academy.name) === normalizeName(name),
  )

/* ---------- Logo ---------- */

export const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
export const MAX_LOGO_FILE_SIZE = 2 * 1024 * 1024 // 2 MB
const LOGO_SIZE = 256 // px, kare tuvale oran korunarak sığdırılır

/**
 * Logoyu 256 px kareye (oranı bozmadan, şeffaf kenarlarla) sığdırıp WebP data URL döndürür.
 * ⚠️ Mock: dosya depolama Supabase Storage ile gelene kadar küçük resim logo_url'de tutulur.
 */
export async function resizeLogo(file) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const width = image.naturalWidth || LOGO_SIZE
    const height = image.naturalHeight || LOGO_SIZE
    const scale = Math.min(LOGO_SIZE / width, LOGO_SIZE / height)
    const canvas = document.createElement('canvas')
    canvas.width = LOGO_SIZE
    canvas.height = LOGO_SIZE
    const drawWidth = width * scale
    const drawHeight = height * scale
    canvas
      .getContext('2d')
      .drawImage(
        image,
        (LOGO_SIZE - drawWidth) / 2,
        (LOGO_SIZE - drawHeight) / 2,
        drawWidth,
        drawHeight,
      )
    return canvas.toDataURL('image/webp', 0.9)
  } finally {
    URL.revokeObjectURL(url)
  }
}
