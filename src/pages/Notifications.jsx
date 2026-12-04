import { CheckCheck } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, EmptyState, Icon3D, Pagination, Skeleton, Tabs } from '../components/ui'
import NotificationItem from '../features/notifications/NotificationItem.jsx'
import { notificationLink } from '../features/notifications/notificationTypes.js'
import { useNotifications } from '../features/notifications/useNotifications.js'
import { useAuth } from '../hooks/useAuth.js'
import { toast } from '../hooks/useToast.js'

const PAGE_SIZE = 10

function ListSkeleton() {
  return (
    <Card padding="sm" className="space-y-2" aria-busy="true">
      {[0, 1, 2, 3].map((key) => (
        <div key={key} className="flex items-center gap-3 p-2">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </Card>
  )
}

/** Bütün bildirimler: Tümü / Okunmamış sekmeleri, okundu işaretleme, tıklayınca ilgili sayfa */
export default function Notifications() {
  const { role } = useAuth()
  const { notifications, unreadCount, loading, markRead, markAllRead } = useNotifications()
  const navigate = useNavigate()
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(1)
  const [marking, setMarking] = useState(false)

  const list = tab === 'unread' ? notifications.filter((item) => !item.is_read) : notifications
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visible = list.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const openNotification = (notification) => {
    markRead(notification)
    navigate(notificationLink(notification, role))
  }

  const handleMarkAll = async () => {
    setMarking(true)
    try {
      const count = await markAllRead()
      if (count > 0) toast.success('Bütün bildirimler okundu olarak işaretlendi.')
    } catch {
      toast.error('Bildirimler güncellenemedi. Lütfen tekrar dene.')
    } finally {
      setMarking(false)
    }
  }

  const renderList = () => {
    if (loading) return <ListSkeleton />
    if (visible.length === 0) {
      return (
        <Card>
          <EmptyState
            icon={<Icon3D name="bell" size={64} alt="" />}
            title={tab === 'unread' ? 'Okunmamış bildirimin yok' : 'Henüz bildirimin yok'}
            description={
              tab === 'unread'
                ? 'Hepsini okudun. Yeni bir gelişme olduğunda burada görünecek.'
                : 'Talepler, görüşmeler ve notlarla ilgili gelişmeler burada listelenir.'
            }
          />
        </Card>
      )
    }
    return (
      <div className="space-y-4">
        <Card padding="sm">
          <ul className="space-y-1">
            {visible.map((notification) => (
              <li key={notification.id} className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <NotificationItem notification={notification} onOpen={openNotification} />
                </div>
                {!notification.is_read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="shrink-0"
                    onClick={() => markRead(notification)}
                    aria-label={`Okundu işaretle: ${notification.message}`}
                  >
                    <CheckCheck size={16} aria-hidden="true" />
                    <span className="hidden sm:inline">Okundu</span>
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Card>
        <Pagination
          page={currentPage}
          pageCount={pageCount}
          onPageChange={setPage}
          totalItems={list.length}
          pageSize={PAGE_SIZE}
        />
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-h1">Bildirimler</h1>
          <p className="text-muted" aria-live="polite">
            {unreadCount > 0
              ? `${unreadCount} okunmamış bildirimin var`
              : 'Okunmamış bildirimin yok'}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={handleMarkAll}
          loading={marking}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={18} aria-hidden="true" />
          Tümünü okundu yap
        </Button>
      </header>

      <Tabs
        label="Bildirimler"
        value={tab}
        onChange={(value) => {
          setTab(value)
          setPage(1)
        }}
        items={[
          { value: 'all', label: 'Tümü', count: notifications.length, content: renderList() },
          { value: 'unread', label: 'Okunmamış', count: unreadCount, content: renderList() },
        ]}
      />
    </section>
  )
}
