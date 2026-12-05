import { createContext, useContext } from 'react'

// Bildirim durumu: NotificationsProvider (NotificationsProvider.jsx) tarafından doldurulur.
export const NotificationsContext = createContext(null)

/**
 * Kullanım: const { notifications, unreadCount, loading, refresh, markRead, markAllRead } = useNotifications()
 * notifications: kullanıcının bildirimleri, en yeni üstte
 */
export function useNotifications() {
  const context = useContext(NotificationsContext)
  if (!context) {
    throw new Error('useNotifications, NotificationsProvider içinde kullanılmalı.')
  }
  return context
}
