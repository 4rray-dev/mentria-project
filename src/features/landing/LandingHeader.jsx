import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '../../assets/logo.svg'
import { useAuth } from '../../hooks/useAuth.js'
import { getHomePath } from '../../utils/roles.js'
import { NAV_LINKS } from './content.js'

const navLinkClass =
  'rounded-input px-1 py-2 text-small text-muted transition-colors hover:text-ink focus-ring'

/** Üst bar: logo, bölüm linkleri, Giriş Yap ve Demo Talep Et. Hero ile birlikte hep koyu. */
export default function LandingHeader() {
  const { currentUser: user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="dark sticky top-0 z-30 border-b border-line bg-page/90 text-ink backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
        <a
          href="#top"
          className="flex items-center gap-2 rounded-input text-h3 font-extrabold focus-ring"
        >
          <img src={logo} alt="" width="32" height="32" />
          MENTRIA
        </a>

        <nav aria-label="Sayfa bölümleri" className="hidden md:block">
          <ul className="flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={navLinkClass}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to={user ? getHomePath(user.role) : '/login'}
            className="rounded-full px-4 py-2 text-small font-bold transition-colors hover:bg-line focus-ring"
          >
            {user ? 'Panele git' : 'Giriş Yap'}
          </Link>
          <a
            href="#demo"
            className="hidden rounded-full bg-brand px-5 py-2 text-small font-bold text-on-brand transition hover:brightness-95 focus-ring sm:inline-flex"
          >
            Demo Talep Et
          </a>
          <button
            type="button"
            className="rounded-full p-2 hover:bg-line focus-ring md:hidden"
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-menu"
            aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="landing-mobile-menu"
          aria-label="Sayfa bölümleri"
          className="border-t border-line px-4 pb-4 md:hidden"
        >
          <ul className="flex flex-col pt-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={closeMenu} className={`${navLinkClass} block py-3`}>
                  {link.label}
                </a>
              </li>
            ))}
            <li className="pt-2 sm:hidden">
              <a
                href="#demo"
                onClick={closeMenu}
                className="flex h-11 items-center justify-center rounded-full bg-brand font-bold text-on-brand focus-ring"
              >
                Demo Talep Et
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
