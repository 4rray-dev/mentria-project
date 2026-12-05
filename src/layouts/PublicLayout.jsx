import { Link, Outlet } from 'react-router-dom'
import logo from '../assets/logo.svg'
import SiteCredit from '../components/SiteCredit.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { getHomePath } from '../utils/roles.js'

function PublicLayout() {
  const { currentUser: user } = useAuth()

  return (
    <div className="flex min-h-screen flex-col">
      {/* Klavye kullanıcıları için: üst bardaki bağlantıları atlayıp içeriğe geçer */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-on-brand"
      >
        İçeriğe geç
      </a>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-input text-h3 font-extrabold focus-ring"
          >
            <img src={logo} alt="" width="32" height="32" />
            MENTRIA
          </Link>

          <Link
            to={user ? getHomePath(user.role) : '/login'}
            className="rounded-full bg-brand px-5 py-2 text-small font-bold text-on-brand transition-opacity duration-150 ease-out hover:opacity-90 focus-ring"
          >
            {user ? 'Panele git' : 'Giriş Yap'}
          </Link>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line py-6">
        <p className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-small text-muted sm:flex-row sm:justify-between md:px-8">
          <SiteCredit />
        </p>
      </footer>
    </div>
  )
}

export default PublicLayout
