import { Suspense, useEffect, useRef, useState } from 'react'
import {
  Building2,
  CalendarClock,
  CalendarDays,
  ChartColumn,
  ChevronDown,
  Handshake,
  Inbox,
  LayoutDashboard,
  Menu,
  PanelLeft,
  Search,
  Settings,
  Target,
  Users,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.svg'
import ErrorBoundary from '../components/ErrorBoundary.jsx'
import { Avatar, Skeleton } from '../components/ui'
import { useAcademyBranding } from '../features/academies/useAcademyBranding.js'
import NotificationBell from '../features/notifications/NotificationBell.jsx'
import NotificationsProvider from '../features/notifications/NotificationsProvider.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { cn } from '../utils/cn.js'
import { readJSON, writeJSON } from '../utils/storage.js'
import { ROLES, ROLE_LABELS, getHomePath } from '../utils/roles.js'

// Rol bazlı menüler — docs/sayfa-haritasi.md · Bölüm 4
// Profilim ve Ayarlar menüde yok; sağ üstteki kullanıcı menüsünden açılır.
// end: true → yalnızca tam eşleşmede aktif (ör. /mentee, /mentee/mentors'ta aktif görünmesin)
// icon: Lucide çizgi ikonu (menüde etiketin solunda)
const MENUS = {
  [ROLES.MENTEE]: [
    { to: '/mentee', label: 'Ana Sayfa', icon: LayoutDashboard, end: true },
    { to: '/mentee/mentors', label: 'Mentor Bul', icon: Search },
    { to: '/mentee/requests', label: 'Taleplerim', icon: Inbox },
    { to: '/sessions', label: 'Görüşmelerim', icon: CalendarDays },
    { to: '/goals', label: 'Hedeflerim', icon: Target },
  ],
  [ROLES.MENTOR]: [
    { to: '/mentor', label: 'Ana Sayfa', icon: LayoutDashboard, end: true },
    { to: '/mentor/requests', label: 'Gelen Talepler', icon: Inbox },
    { to: '/mentor/availability', label: 'Müsaitliğim', icon: CalendarClock },
    { to: '/sessions', label: 'Görüşmelerim', icon: CalendarDays },
    { to: '/goals', label: 'Hedefler', icon: Target },
  ],
  [ROLES.ACADEMY_ADMIN]: [
    { to: '/admin', label: 'Ana Sayfa', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Kullanıcılar', icon: Users },
    { to: '/admin/matches', label: 'Eşleşmeler', icon: Handshake },
    { to: '/admin/reports', label: 'Raporlar', icon: ChartColumn },
    { to: '/admin/settings', label: 'Akademi Ayarları', icon: Settings },
  ],
  [ROLES.SUPER_ADMIN]: [
    { to: '/superadmin', label: 'Akademiler', icon: Building2 },
    { to: '/admin/reports', label: 'Raporlar', icon: ChartColumn },
  ],
}

// Profil sayfası yalnızca mentor ve mentee için var (sayfa haritası · Bölüm 5)
const ROLES_WITH_PROFILE = [ROLES.MENTOR, ROLES.MENTEE]

// Masaüstü kenar çubuğu daraltma tercihi (localStorage: 'mentria:sidebar-collapsed')
const SIDEBAR_COLLAPSED_KEY = 'sidebar-collapsed'
// Fare yalnızca üzerinden geçerken menü açılıp kapanmasın diye kısa gecikmeler (ms)
const PEEK_OPEN_DELAY = 120
const PEEK_CLOSE_DELAY = 200

/* ---------- Parçalar ---------- */

// compact: dar kenar çubuğunda yalnızca logo görünür ("MENTRIA" ekran okuyucuda kalır)
function Brand({ to, compact = false, onNavigate }) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      className="flex shrink-0 items-center gap-2 rounded-input text-h3 font-extrabold whitespace-nowrap focus-ring"
    >
      <img src={logo} alt="" width="32" height="32" />
      <span className={cn(compact && 'sr-only')}>MENTRIA</span>
    </Link>
  )
}

// collapsed: daraltılmış kenar çubuğu düzeni (ikonlar dar hâlde ve üstüne gelince aynı yerde kalır)
// iconOnly: yalnızca ikonlar; menü adı fare ipucu (title) ve ekran okuyucu (aria-label) için kalır
function SidebarNav({ items, collapsed = false, iconOnly = false, onNavigate }) {
  return (
    <nav
      aria-label="Ana menü"
      className={cn('flex-1 overflow-y-auto py-4', collapsed ? 'px-2' : 'px-3')}
    >
      <ul className="space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              onClick={onNavigate}
              title={iconOnly ? label : undefined}
              aria-label={iconOnly ? label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-full py-2.5 whitespace-nowrap transition-colors duration-150 ease-out focus-ring',
                  collapsed ? 'px-3.5' : 'px-4',
                  // Aktif öğe sakin: açık limon zemin, koyu limon ikon (tasarım dili)
                  isActive
                    ? 'bg-brand-soft font-semibold text-ink'
                    : 'text-muted hover:bg-sand hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={20}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className={cn('shrink-0', isActive && 'text-brand-ink')}
                  />
                  <span className={cn(iconOnly && 'sr-only')}>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * Masaüstü kenar çubuğu. Daraltılınca 64px'e iner ve yalnızca ikonlar görünür;
 * fare üstüne gelince (ya da klavyeyle menüye girilince) içeriği itmeden, gölgeyle geçici olarak açılır.
 */
function DesktopSidebar({ items, homePath, collapsed, onToggle }) {
  const [peeking, setPeeking] = useState(false)
  const peekTimer = useRef(null)
  const narrow = collapsed && !peeking

  useEffect(() => () => clearTimeout(peekTimer.current), [])

  const toggleCollapsed = () => {
    clearTimeout(peekTimer.current)
    setPeeking(false)
    onToggle()
  }

  const openPeek = () => {
    clearTimeout(peekTimer.current)
    if (collapsed) peekTimer.current = setTimeout(() => setPeeking(true), PEEK_OPEN_DELAY)
  }
  const closePeek = () => {
    clearTimeout(peekTimer.current)
    peekTimer.current = setTimeout(() => setPeeking(false), PEEK_CLOSE_DELAY)
  }

  const toggleLabel = collapsed ? 'Menüyü genişlet' : 'Menüyü daralt'

  return (
    <aside
      id="app-sidebar"
      // Göz atma yalnızca fare ve klavyeyle; dokunmatik ekranda ikona dokunmak doğrudan sayfaya gider
      onPointerEnter={(event) => event.pointerType === 'mouse' && openPeek()}
      onPointerLeave={(event) => event.pointerType === 'mouse' && closePeek()}
      onFocus={(event) => event.target.matches(':focus-visible') && openPeek()}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && closePeek()}
      className={cn(
        'fixed inset-y-0 left-0 z-40 hidden flex-col overflow-hidden border-r border-line bg-surface transition-[width,box-shadow] duration-200 ease-out md:flex',
        narrow ? 'w-16' : 'w-64',
        collapsed && peeking && 'shadow-soft',
      )}
    >
      {/* Daraltılmışken logo ve düğme 64px'e yan yana sığmaz: düğme logonun altına geçer.
          Öğeler hep aynı kalır (yalnızca yerleri değişir), böylece düğmedeki klavye odağı kaybolmaz. */}
      <div
        className={cn(
          'flex shrink-0 flex-wrap items-center',
          collapsed ? 'px-3.5' : 'h-16 justify-between pr-3 pl-6',
        )}
      >
        <div className={cn('flex items-center', collapsed && 'h-16 w-full pl-0.5')}>
          <Brand to={homePath} compact={narrow} />
        </div>
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar"
          title={toggleLabel}
          className="rounded-full p-2 text-muted transition-colors hover:bg-sand hover:text-ink focus-ring"
        >
          <PanelLeft size={20} aria-hidden="true" />
          <span className="sr-only">{toggleLabel}</span>
        </button>
      </div>
      <SidebarNav items={items} collapsed={collapsed} iconOnly={narrow} />
    </aside>
  )
}

function UserMenu({ user, onSignOut }) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)

  // Dışarı tıklayınca veya ESC'ye basınca kapat
  useEffect(() => {
    if (!open) return undefined

    const handlePointer = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false)
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const close = () => setOpen(false)
  const itemClass = 'block w-full rounded-input px-3 py-2 text-left hover:bg-page focus-ring'

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="user-menu"
        className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-page focus-ring"
      >
        <Avatar name={`${user.first_name} ${user.last_name}`} src={user.avatar_url} size="sm" />
        <span className="hidden text-small sm:block">
          {user.first_name} {user.last_name}
        </span>
        <ChevronDown size={20} aria-hidden="true" />
        <span className="sr-only">Kullanıcı menüsü</span>
      </button>

      {open && (
        <div
          id="user-menu"
          className="absolute right-0 z-50 mt-2 w-60 rounded-card border border-line bg-surface p-2 shadow-soft"
        >
          <div className="border-b border-line px-3 pt-1 pb-3">
            <p className="font-bold">
              {user.first_name} {user.last_name}
            </p>
            <p className="text-small text-muted">{ROLE_LABELS[user.role]}</p>
          </div>
          <ul className="pt-2">
            {ROLES_WITH_PROFILE.includes(user.role) && (
              <li>
                <Link to="/profile" onClick={close} className={itemClass}>
                  Profilim
                </Link>
              </li>
            )}
            <li>
              <Link to="/settings" onClick={close} className={itemClass}>
                Ayarlar
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  close()
                  onSignOut()
                }}
                className={cn(itemClass, 'text-danger')}
              >
                Çıkış Yap
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}

/* ---------- Layout ---------- */

/** Sayfa parçası inerken içerik alanında gösterilen yer tutucu (routes/index.jsx de kullanır) */
export function PageFallback() {
  return (
    <div role="status" className="space-y-6" aria-busy="true">
      <span className="sr-only">Sayfa yükleniyor</span>
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  )
}

function AppLayout() {
  const { currentUser: user, academy, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => readJSON(SIDEBAR_COLLAPSED_KEY) === true,
  )
  const openButtonRef = useRef(null)
  const closeButtonRef = useRef(null)

  const closeMenu = () => setMenuOpen(false)

  // Mobil menü açıkken: ESC ile kapat, ekran 768px üstüne çıkarsa kapat, odağı menüye taşı
  useEffect(() => {
    if (!menuOpen) return undefined

    closeButtonRef.current?.focus()

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        openButtonRef.current?.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 768px)')
    const handleResize = (event) => {
      if (event.matches) setMenuOpen(false)
    }

    document.addEventListener('keydown', handleKey)
    desktop.addEventListener('change', handleResize)
    return () => {
      document.removeEventListener('keydown', handleKey)
      desktop.removeEventListener('change', handleResize)
    }
  }, [menuOpen])

  // Daraltma tercihi bu tarayıcıda hatırlanır
  const toggleSidebar = () => {
    const next = !sidebarCollapsed
    writeJSON(SIDEBAR_COLLAPSED_KEY, next)
    setSidebarCollapsed(next)
  }

  const handleSignOut = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  // Akademi rengi (FE-32): süper admin platform geneli çalışır, MENTRIA renginde kalır
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  useAcademyBranding(isSuperAdmin ? null : academy?.primary_color)

  // Çıkış anında kısa süre kullanıcı boş kalabilir; ProtectedRoute zaten /login'e yönlendirir
  if (!user) return null

  const items = MENUS[user.role] ?? []
  const homePath = getHomePath(user.role)
  // Süper admin platform geneli çalışır; diğer roller kendi akademisinin adını görür
  const academyName = isSuperAdmin ? 'Platform Yönetimi' : (academy?.name ?? 'Akademi')
  const academyLogo = isSuperAdmin ? null : academy?.logo_url

  return (
    <NotificationsProvider>
      <div className="min-h-screen">
        <a
          href="#main"
          inert={menuOpen}
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-on-brand"
        >
          İçeriğe geç
        </a>

        {/* Masaüstü sidebar (768px ve üstü) */}
        <DesktopSidebar
          items={items}
          homePath={homePath}
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
        />

        {/* Mobil çekmece menü (768px altı) */}
        {menuOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Menüyü kapat"
              onClick={closeMenu}
              className="absolute inset-0 h-full w-full bg-black/50"
            />
            <div
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Ana menü"
              className="relative flex h-full w-72 max-w-[85%] flex-col bg-surface shadow-soft"
            >
              <div className="flex h-16 items-center justify-between px-4">
                <Brand to={homePath} onNavigate={closeMenu} />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => {
                    closeMenu()
                    openButtonRef.current?.focus()
                  }}
                  className="rounded-full p-2 hover:bg-page focus-ring"
                >
                  <X size={22} aria-hidden="true" />
                  <span className="sr-only">Menüyü kapat</span>
                </button>
              </div>
              <SidebarNav items={items} onNavigate={closeMenu} />
            </div>
          </div>
        )}

        {/* Mobil menü açıkken arka plan klavye ve ekran okuyucu için devre dışı (odak menüde kalır) */}
        <div
          className={cn(
            'transition-[padding] duration-200 ease-out',
            sidebarCollapsed ? 'md:pl-16' : 'md:pl-64',
          )}
          inert={menuOpen}
        >
          {/* Üst bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 md:px-8">
            <button
              ref={openButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="rounded-full p-2 hover:bg-page focus-ring md:hidden"
            >
              <Menu size={22} aria-hidden="true" />
              <span className="sr-only">Menüyü aç</span>
            </button>

            {/* Akademi logosu Akademi Ayarları'ndan gelir (FE-32); yoksa adın baş harfi */}
            <div className="flex min-w-0 items-center gap-3">
              {academyLogo ? (
                <img
                  src={academyLogo}
                  alt=""
                  width="36"
                  height="36"
                  className="size-9 shrink-0 rounded-input object-contain"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-input bg-brand font-extrabold text-on-brand"
                >
                  {academyName[0]}
                </span>
              )}
              <span className="truncate font-bold">{academyName}</span>
            </div>

            {/* Tema seçimi Ayarlar sayfasında (Görünüm) */}
            <div className="ml-auto flex items-center gap-1">
              <NotificationBell />
              <UserMenu user={user} onSignOut={handleSignOut} />
            </div>
          </header>

          <main id="main" className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">
            {/* Sayfa çökerse menü ve üst bar yerinde kalır, yalnızca içerik hata sayfasına döner */}
            <ErrorBoundary resetKey={pathname}>
              {/* Sayfa parçası inerken menü ve üst bar yerinde kalır (routes · code splitting) */}
              <Suspense fallback={<PageFallback />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </NotificationsProvider>
  )
}

export default AppLayout
