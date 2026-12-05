import { Suspense, useEffect, useRef, useState } from 'react'
import { ChevronDown, Menu, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.svg'
import ErrorBoundary from '../components/ErrorBoundary.jsx'
import { Avatar, Skeleton } from '../components/ui'
import { useAcademyBranding } from '../features/academies/useAcademyBranding.js'
import NotificationBell from '../features/notifications/NotificationBell.jsx'
import NotificationsProvider from '../features/notifications/NotificationsProvider.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { cn } from '../utils/cn.js'
import { ROLES, ROLE_LABELS, getHomePath } from '../utils/roles.js'

// Rol bazlı menüler — docs/sayfa-haritasi.md · Bölüm 4
// Profilim ve Ayarlar menüde yok; sağ üstteki kullanıcı menüsünden açılır.
// end: true → yalnızca tam eşleşmede aktif (ör. /mentee, /mentee/mentors'ta aktif görünmesin)
const MENUS = {
  [ROLES.MENTEE]: [
    { to: '/mentee', label: 'Ana Sayfa', end: true },
    { to: '/mentee/mentors', label: 'Mentor Bul' },
    { to: '/mentee/requests', label: 'Taleplerim' },
    { to: '/sessions', label: 'Görüşmelerim' },
    { to: '/goals', label: 'Hedeflerim' },
  ],
  [ROLES.MENTOR]: [
    { to: '/mentor', label: 'Ana Sayfa', end: true },
    { to: '/mentor/requests', label: 'Gelen Talepler' },
    { to: '/mentor/availability', label: 'Müsaitliğim' },
    { to: '/sessions', label: 'Görüşmelerim' },
    { to: '/goals', label: 'Hedefler' },
  ],
  [ROLES.ACADEMY_ADMIN]: [
    { to: '/admin', label: 'Ana Sayfa', end: true },
    { to: '/admin/users', label: 'Kullanıcılar' },
    { to: '/admin/matches', label: 'Eşleşmeler' },
    { to: '/admin/reports', label: 'Raporlar' },
    { to: '/admin/settings', label: 'Akademi Ayarları' },
  ],
  [ROLES.SUPER_ADMIN]: [
    { to: '/superadmin', label: 'Akademiler' },
    { to: '/admin/reports', label: 'Raporlar' },
  ],
}

// Profil sayfası yalnızca mentor ve mentee için var (sayfa haritası · Bölüm 5)
const ROLES_WITH_PROFILE = [ROLES.MENTOR, ROLES.MENTEE]

/* ---------- Parçalar ---------- */

function Brand({ to, onNavigate }) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      className="flex items-center gap-2 rounded-input text-h3 font-extrabold focus-ring"
    >
      <img src={logo} alt="" width="32" height="32" />
      MENTRIA
    </Link>
  )
}

function SidebarNav({ items, onNavigate }) {
  return (
    <nav aria-label="Ana menü" className="flex-1 overflow-y-auto px-3 py-4">
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'block rounded-full px-4 py-2.5 transition-colors duration-150 ease-out focus-ring',
                  isActive ? 'bg-brand font-bold text-on-brand' : 'text-ink hover:bg-page',
                )
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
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
        <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-surface md:flex">
          <div className="flex h-16 items-center px-6">
            <Brand to={homePath} />
          </div>
          <SidebarNav items={items} />
        </aside>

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
        <div className="md:pl-64" inert={menuOpen}>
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
