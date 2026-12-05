import { Link } from 'react-router-dom'
import logo from '../../assets/logo.svg'
import SiteCredit from '../../components/SiteCredit.jsx'
import { NAV_LINKS } from './content.js'

export default function LandingFooter() {
  return (
    <footer className="dark bg-page text-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:items-start md:justify-between md:px-8">
        <div className="max-w-xs space-y-3">
          <a
            href="#top"
            className="inline-flex items-center gap-2 rounded-input text-h3 font-extrabold focus-ring"
          >
            <img src={logo} alt="" width="32" height="32" />
            MENTRIA
          </a>
          <p className="text-small text-muted">Akademiler için mentorluk platformu.</p>
        </div>

        <nav aria-label="Alt menü">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-2 text-small">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-muted hover:text-ink focus-ring">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a href="#demo" className="text-muted hover:text-ink focus-ring">
                Demo talep et
              </a>
            </li>
            <li>
              <Link to="/login" className="text-muted hover:text-ink focus-ring">
                Giriş Yap
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line py-6">
        <p className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-small text-muted sm:flex-row sm:justify-between md:px-8">
          <SiteCredit />
        </p>
      </div>
    </footer>
  )
}
