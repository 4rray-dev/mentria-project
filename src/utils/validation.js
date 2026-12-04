// Form doğrulama yardımcıları (giriş, kayıt ve diğer formlar ortak kullanır)

export const MIN_PASSWORD_LENGTH = 8

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(value.trim())
}

/** Boşsa veya formatı bozuksa hata mesajı, geçerliyse undefined döner. */
export function validateEmail(value) {
  if (!value.trim()) return 'E-posta adresini gir.'
  if (!isValidEmail(value)) return 'Geçerli bir e-posta adresi gir (ör. ad@ornek.com).'
  return undefined
}

/** Kayıt ve şifre belirleme için: boş / kısa şifreyi yakalar. */
export function validateNewPassword(value) {
  if (!value) return 'Bir şifre belirle.'
  if (value.length < MIN_PASSWORD_LENGTH)
    return `Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı.`
  return undefined
}

/** Hata nesnesindeki ilk hatalı alana odaklanır: { email: '...', password: undefined } */
export function focusFirstError(errors, fieldIds) {
  const firstKey = Object.keys(fieldIds).find((key) => errors[key])
  if (firstKey) document.getElementById(fieldIds[firstKey])?.focus()
}
