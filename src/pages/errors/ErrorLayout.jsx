import { Link } from 'react-router-dom'
import { Icon3D } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth.js'
import { getHomePath } from '../../utils/roles.js'

/**
 * Hata sayfalarının ortak görünümü: ikon, kod, başlık, açıklama ve "Ana sayfaya dön".
 * Ana sayfa: giriş yapmışsa rolünün ana sayfası, değilse tanıtım sayfası.
 * actions: ana sayfa butonunun yanına eklenecek ek butonlar (ör. "Tekrar dene")
 */
export default function ErrorLayout({ icon, code, title, description, actions }) {
  const { currentUser } = useAuth()

  return (
    <section
      aria-labelledby="error-title"
      className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-12 text-center md:py-20"
    >
      <Icon3D name={icon} size={128} alt="" loading="eager" />
      {code && (
        <p className="text-6xl leading-none font-semibold tracking-tight" aria-hidden="true">
          {code}
        </p>
      )}
      <h1 id="error-title" className="text-h2">
        {code && <span className="sr-only">{code} · </span>}
        {title}
      </h1>
      {description && <p className="text-muted">{description}</p>}
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link
          to={currentUser ? getHomePath(currentUser.role) : '/'}
          className="inline-flex h-11 items-center rounded-full bg-brand px-6 font-bold text-on-brand transition hover:brightness-95 focus-ring"
        >
          Ana sayfaya dön
        </Link>
        {actions}
      </div>
    </section>
  )
}
