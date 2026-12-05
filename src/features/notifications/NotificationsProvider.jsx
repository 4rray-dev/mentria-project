import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import {
  ensureSessionReminders,
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notifications.js'
import { ROLES } from '../../utils/roles.js'
import { NotificationsContext } from './useNotifications.js'

const HAS_SESSIONS = [ROLES.MENTOR, ROLES.MENTEE]

/**
 * Giriş yapmış kullanıcının bildirimleri (üst bardaki zil + Bildirimler sayfası aynı veriyi kullanır).
 * Sayfa değiştiğinde ve pencereye geri dönüldüğünde yenilenir; böylece okunmamış sayısı güncel kalır.
 */
export default function NotificationsProvider({ children }) {
  const { academyId, currentUser } = useAuth()
  const { pathname } = useLocation()
  const [state, setState] = useState({ userId: null, items: [] })

  const load = useCallback(async () => {
    if (HAS_SESSIONS.includes(currentUser.role)) {
      await ensureSessionReminders(academyId, currentUser)
    }
    return getUserNotifications(academyId, currentUser.id)
  }, [academyId, currentUser])

  const refresh = useCallback(
    () =>
      load()
        .then((items) => setState({ userId: currentUser.id, items }))
        .catch(() => {}),
    [load, currentUser.id],
  )

  // İlk yükleme + her sayfa değişiminde yenile
  useEffect(() => {
    let ignore = false
    load()
      .then((items) => {
        if (!ignore) setState({ userId: currentUser.id, items })
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [load, currentUser.id, pathname])

  // Başka sekmede bir şey olduysa pencereye dönünce güncelle
  useEffect(() => {
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [refresh])

  const markRead = useCallback(
    async (notification) => {
      if (notification.is_read) return
      // Ekranda hemen okundu görünsün; kayıt arkadan yazılır
      setState((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === notification.id ? { ...item, is_read: true } : item,
        ),
      }))
      try {
        await markNotificationRead(academyId, notification.id)
      } finally {
        await refresh()
      }
    },
    [academyId, refresh],
  )

  const markAllRead = useCallback(async () => {
    const count = await markAllNotificationsRead(academyId, currentUser.id)
    await refresh()
    return count
  }, [academyId, currentUser.id, refresh])

  const value = useMemo(() => {
    const items = state.userId === currentUser.id ? state.items : []
    return {
      notifications: items,
      unreadCount: items.filter((item) => !item.is_read).length,
      loading: state.userId !== currentUser.id,
      refresh,
      markRead,
      markAllRead,
    }
  }, [state, currentUser.id, refresh, markRead, markAllRead])

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}
