// Bildirim türleri (FE-28): her türün kategorisi (bildirim tercihleri için) ve tıklanınca
// gidilecek sayfa. Sayfa alıcının rolüne göre seçilir. İkonlar NotificationItem.jsx'te.
import { ROLES } from '../../utils/roles.js'

// Bildirim tercihleri (Ayarlar) bu kategorilere göre açılıp kapanır
export const NOTIFICATION_CATEGORIES = [
  {
    key: 'requests',
    label: 'Talepler ve eşleşmeler',
    hint: 'Yeni mentorluk talebi, talebin onaylanması / reddedilmesi, eşleşme değişiklikleri',
    roles: [ROLES.MENTOR, ROLES.MENTEE],
  },
  {
    key: 'sessions',
    label: 'Görüşme planlama',
    hint: 'Görüşme planlandı, saati değişti, iptal edildi',
    roles: [ROLES.MENTOR, ROLES.MENTEE],
  },
  {
    key: 'reminders',
    label: 'Görüşme hatırlatmaları',
    hint: 'Görüşmeye 24 saatten az kala hatırlatma',
    roles: [ROLES.MENTOR, ROLES.MENTEE],
  },
  {
    key: 'notes',
    label: 'Görüşme notları',
    hint: 'Mentorun görüşme notu eklediğinde',
    roles: [ROLES.MENTEE],
  },
  {
    key: 'account',
    label: 'Hesap talepleri',
    hint: 'Kullanıcıların hesap dondurma talepleri',
    roles: [ROLES.ACADEMY_ADMIN],
  },
]

/** Kullanıcının rolüne uygun tercih kategorileri */
export const categoriesForRole = (role) =>
  NOTIFICATION_CATEGORIES.filter((category) => category.roles.includes(role))

const requestsPage = (role) => (role === ROLES.MENTOR ? '/mentor/requests' : '/mentee/requests')

export const NOTIFICATION_TYPES = {
  request_received: { category: 'requests', link: () => '/mentor/requests' },
  request_withdrawn: { category: 'requests', link: () => '/mentor/requests' },
  request_accepted: { category: 'requests', link: () => '/mentee/requests' },
  request_rejected: { category: 'requests', link: () => '/mentee/requests' },
  match_created: { category: 'requests', link: () => '/goals' },
  match_ended: { category: 'requests', link: requestsPage },
  session_scheduled: { category: 'sessions', link: () => '/sessions' },
  session_rescheduled: { category: 'sessions', link: () => '/sessions' },
  session_cancelled: { category: 'sessions', link: () => '/sessions' },
  session_no_show: { category: 'sessions', link: () => '/sessions' },
  session_reminder: { category: 'reminders', link: () => '/sessions' },
  session_note: { category: 'notes', link: () => '/sessions' },
  account_freeze_request: { category: 'account', link: () => '/admin/users?status=freeze' },
}

const FALLBACK = { category: null, link: () => '/notifications' }

export const typeInfo = (type) => NOTIFICATION_TYPES[type] ?? FALLBACK

/** Bildirime tıklanınca gidilecek sayfa (alıcının rolüne göre) */
export const notificationLink = (notification, role) => typeInfo(notification.type).link(role)
