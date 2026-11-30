import { Link, Outlet } from 'react-router-dom'
import logo from '../assets/logo.svg'
import { useTempSession } from '../hooks/useTempSession.js'
import { getHomePath } from '../utils/roles.js'

const CURRENT_YEAR = new Date().getFullYear()

function PublicLayout() {
  const { user } = useTempSession()

  return (
    <div className="flex min-h-screen flex-col">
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

      <footer className="border-t border-line py-6 text-center text-small text-muted">
        © {CURRENT_YEAR} MENTRIA
      </footer>
    </div>
  )
}

export default PublicLayout
