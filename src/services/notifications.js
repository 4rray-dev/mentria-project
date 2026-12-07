import { typeInfo } from '../features/notifications/notificationTypes.js'
import { createCrudService, insertWithoutResult } from './db.js'
import { getProfileById } from './profiles.js'
import { getSessions } from './sessions.js'

const notifications = createCrudService('notifications')

export const getNotifications = notifications.list
export const getNotificationById = notifications.getById
// Bildirim çoğunlukla başka kullanıcıya gönderilir ve onu yalnızca alıcısı okuyabilir;
// bu yüzden eklenen kayıt geri okunmaz (dönen nesnede id ve created_at yoktur)
export const createNotification = (academyId, data) =>
  insertWithoutResult('notifications', academyId, data)
export const updateNotification = notifications.update
export const deleteNotification = notifications.remove

/** Kullanıcı bu kategoriyi kapattıysa false (alan yoksa hepsi açık sayılır) */
export function wantsCategory(profile, category) {
  if (!category) return true
  return profile?.notification_preferences?.[category] !== false
}

/**
 * Bildirim gönderir (FE-28). Alıcı ilgili kategoriyi Ayarlar'dan kapattıysa gönderilmez.
 * data: { user_id, type, message, session_id? } → oluşan kayıt ya da null
 */
export async function notify(academyId, { user_id: userId, type, message, ...rest }) {
  const recipient = await getProfileById(academyId, userId)
  if (!wantsCategory(recipient, typeInfo(type).category)) return null
  return createNotification(academyId, {
    user_id: userId,
    type,
    message,
    ...rest,
    is_read: false,
    read_at: null,
  })
}

/** Kullanıcının bildirimleri, en yeni üstte */
export async function getUserNotifications(academyId, userId) {
  const list = await getNotifications(academyId, { user_id: userId })
  return list.sort((a, b) => b.created_at.localeCompare(a.created_at))
}

export const markNotificationRead = (academyId, id) =>
  updateNotification(academyId, id, { is_read: true, read_at: new Date().toISOString() })

/** Kullanıcının okunmamış bütün bildirimlerini okundu yapar; güncellenen sayıyı döner */
export async function markAllNotificationsRead(academyId, userId) {
  const unread = (await getNotifications(academyId, { user_id: userId })).filter(
    (item) => !item.is_read,
  )
  await Promise.all(unread.map((item) => markNotificationRead(academyId, item.id)))
  return unread.length
}

const DAY_MS = 24 * 60 * 60 * 1000
const reminderTime = new Intl.DateTimeFormat('tr-TR', {
  timeZone: 'Europe/Istanbul',
  weekday: 'long',
  hour: '2-digit',
  minute: '2-digit',
})

/**
 * Görüşme hatırlatması: 24 saatten az kalan planlı görüşmeler için birer kez bildirim oluşturur.
 * Kullanıcı uygulamayı açtığında kontrol edilir (sunucuda zamanlanmış görev gerekmez).
 */
// Aynı kullanıcı için eşzamanlı çağrılar (sayfa değişimi + odak) sırayla çalışır.
// İki cihaz aynı anda açarsa veritabanındaki tekillik kuralı ikinci hatırlatmayı reddeder; o hata yok sayılır.
const reminderQueue = new Map()

export function ensureSessionReminders(academyId, user, now = new Date()) {
  const key = `${academyId}:${user.id}`
  const previous = reminderQueue.get(key) ?? Promise.resolve()
  const next = previous.catch(() => {}).then(() => createDueReminders(academyId, user, now))
  reminderQueue.set(key, next)
  return next
}

async function createDueReminders(academyId, user, now) {
  const own = user.role === 'mentor' ? { mentor_id: user.id } : { mentee_id: user.id }
  const [sessions, existing, profile] = await Promise.all([
    getSessions(academyId, { ...own, status: 'scheduled' }),
    getNotifications(academyId, { user_id: user.id, type: 'session_reminder' }),
    getProfileById(academyId, user.id),
  ])
  if (!wantsCategory(profile, 'reminders')) return 0

  const reminded = new Set(existing.map((item) => item.session_id))
  const due = sessions.filter((session) => {
    const diff = new Date(session.scheduled_at).getTime() - now.getTime()
    return diff > 0 && diff <= DAY_MS && !reminded.has(session.id)
  })

  const created = await Promise.all(
    due.map((session) =>
      createNotification(academyId, {
        user_id: user.id,
        type: 'session_reminder',
        session_id: session.id,
        message: `Hatırlatma: "${session.topic}" görüşmen ${reminderTime.format(new Date(session.scheduled_at))} saatinde.`,
        is_read: false,
        read_at: null,
      }).catch(() => null),
    ),
  )
  return created.filter(Boolean).length
}
