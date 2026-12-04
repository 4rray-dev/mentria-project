import { Bell } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import NotificationItem from './NotificationItem.jsx'
import { notificationLink } from './notificationTypes.js'
import { useNotifications } from './useNotifications.js'

const PANEL_LIMIT = 6

/** Üst bardaki zil: okunmamış sayısı + son bildirimlerin açılır paneli */
export default function NotificationBell() {
  const { role } = useAuth()
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const panelId = useId()

  // Dışarı tıklayınca ya da ESC ile kapanır (ESC'de odak zile döner)
  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const openNotification = (notification) => {
    setOpen(false)
    markRead(notification)
    navigate(notificationLink(notification, role))
  }

  const handleMarkAll = async () => {
    const count = await markAllRead()
    if (count > 0) toast.success('Bütün bildirimler okundu olarak işaretlendi.')
  }

  const badge = unreadCount > 9 ? '9+' : String(unreadCount)
  const recent = notifications.slice(0, PANEL_LIMIT)

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="relative rounded-full p-2 hover:bg-page focus-ring"
      >
        <Bell size={22} aria-hidden="true" />
        <span className="sr-only">
          Bildirimler{unreadCount > 0 ? `, ${unreadCount} okunmamış` : ''}
        </span>
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] leading-none font-bold text-white"
          >
            {badge}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Son bildirimler"
          className="fixed inset-x-2 top-16 z-40 rounded-card border border-line bg-surface shadow-soft sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <p className="font-bold">Bildirimler</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="rounded-input px-1 text-small font-bold text-link hover:underline focus-ring"
              >
                Tümünü okundu yap
              </button>
            )}
          </div>

          {recent.length === 0 ? (
            <p className="px-4 py-8 text-center text-small text-muted">Henüz bildirimin yok.</p>
          ) : (
            <ul className="max-h-[60vh] space-y-1 overflow-y-auto p-2">
              {recent.map((notification) => (
                <li key={notification.id}>
                  <NotificationItem notification={notification} onOpen={openNotification} compact />
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-line p-2">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block rounded-input px-3 py-2 text-center text-small font-bold hover:bg-line focus-ring"
            >
              Tümünü gör
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
