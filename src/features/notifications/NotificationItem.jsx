import {
  AlarmClock,
  Bell,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Handshake,
  NotebookPen,
  Snowflake,
  UserCheck,
  UserMinus,
  UserPlus,
  UserX,
} from 'lucide-react'
import { cn } from '../../utils/cn.js'
import { timeAgo } from '../../utils/date.js'

const ICONS = {
  request_received: UserPlus,
  request_withdrawn: UserMinus,
  request_accepted: UserCheck,
  request_rejected: UserX,
  match_created: Handshake,
  match_ended: UserMinus,
  session_scheduled: CalendarCheck,
  session_rescheduled: CalendarClock,
  session_cancelled: CalendarX,
  session_no_show: CalendarX,
  session_reminder: AlarmClock,
  session_note: NotebookPen,
  account_freeze_request: Snowflake,
}

const fullDate = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeStyle: 'short' })

/**
 * Tek bildirim satırı (zil paneli ve Bildirimler sayfası). Tamamı tıklanabilir bir butondur:
 * onOpen → okundu işaretlenir ve ilgili sayfaya gidilir. Okunmamışlar vurgulu ve noktalıdır.
 */
export default function NotificationItem({ notification, onOpen, compact = false }) {
  const Icon = ICONS[notification.type] ?? Bell
  const unread = !notification.is_read

  return (
    <button
      type="button"
      onClick={() => onOpen(notification)}
      className={cn(
        'flex w-full items-start gap-3 rounded-input text-left transition-colors hover:bg-line focus-ring',
        compact ? 'px-3 py-2.5' : 'px-4 py-3',
        unread && 'bg-brand/10',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full',
          unread ? 'bg-brand text-on-brand' : 'bg-line text-muted',
        )}
      >
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className={cn('block text-small', unread ? 'font-bold text-ink' : 'text-ink')}>
          {unread && <span className="sr-only">Okunmadı: </span>}
          {notification.message}
        </span>
        <time
          dateTime={notification.created_at}
          title={fullDate.format(new Date(notification.created_at))}
          className="block text-small text-muted"
        >
          {timeAgo(notification.created_at)}
        </time>
      </span>
      {unread && (
        <span
          aria-hidden="true"
          className="mt-2 size-2.5 shrink-0 rounded-full bg-brand ring-2 ring-ink/10"
        />
      )}
    </button>
  )
}
