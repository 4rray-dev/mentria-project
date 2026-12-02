import { Card, Icon3D } from '../../components/ui'

/** Giriş, kayıt ve şifremi unuttum sayfalarının ortak çerçevesi */
export default function AuthCard({ icon, title, description, children, footer }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 md:py-16">
      <Card padding="lg" className="space-y-6">
        <div className="space-y-3 text-center">
          {icon && <Icon3D name={icon} size={64} alt="" loading="eager" className="mx-auto" />}
          <h1 className="text-h1">{title}</h1>
          {description && <p className="text-muted">{description}</p>}
        </div>
        {children}
      </Card>
      {footer && <div className="mt-6 text-center text-muted">{footer}</div>}
    </div>
  )
}
