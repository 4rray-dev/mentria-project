import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button, Input } from '../../components/ui'
import AuthCard from '../../features/auth/AuthCard.jsx'
import FormAlert from '../../features/auth/FormAlert.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { DEMO_ACCOUNTS } from '../../services/auth.js'
import { ROLE_LABELS, getHomePath } from '../../utils/roles.js'
import { focusFirstError, validateEmail } from '../../utils/validation.js'

const FIELD_IDS = { email: 'login-email', password: 'login-password' }

// Her rolün girebildiği ortak sayfalar (docs/sayfa-haritasi.md · Bölüm 5)
const SHARED_PATHS = ['/notifications', '/settings', '/profile/']

/**
 * Giriş sonrası nereye gidilecek: kullanıcı korumalı bir sayfadan /login'e geldiyse ve o sayfa
 * kendi rolüne açıksa oraya, değilse rolünün ana sayfasına.
 */
function getRedirectPath(role, from) {
  const home = getHomePath(role)
  if (!from) return home
  const allowed = from.startsWith(home) || SHARED_PATHS.some((path) => from.startsWith(path))
  return allowed ? from : home
}

function validate({ email, password }) {
  return {
    email: validateEmail(email),
    password: password ? undefined : 'Şifreni gir.',
  }
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }))
    // Kullanıcı düzeltmeye başlayınca o alanın hatası kalkar
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
    if (formError) setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      focusFirstError(nextErrors, FIELD_IDS)
      return
    }

    setSubmitting(true)
    setFormError('')
    try {
      const user = await login(values)
      const from = location.state?.from?.pathname
      navigate(getRedirectPath(user.role, from), { replace: true })
    } catch (error) {
      setFormError(error.message)
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      icon="waving-hand"
      title="Tekrar hoş geldin"
      description="Hesabına giriş yap, mentorluk yolculuğuna devam et."
      footer={
        <>
          Hesabın yok mu? Akademinden gelen davet bağlantısıyla{' '}
          <Link to="/register" className="link">
            kayıt ol
          </Link>
          .
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormAlert>{formError}</FormAlert>
        <Input
          id={FIELD_IDS.email}
          label="E-posta"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="ad@ornek.com"
          value={values.email}
          onChange={update('email')}
          error={errors.email}
          required
        />
        <div className="space-y-2">
          <Input
            id={FIELD_IDS.password}
            label="Şifre"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={update('password')}
            error={errors.password}
            required
          />
          <div className="text-right">
            <Link to="/forgot-password" className="link text-small">
              Şifremi unuttum
            </Link>
          </div>
        </div>
        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Giriş Yap
        </Button>
      </form>

      {/* Sadece geliştirme modunda: demo hesap bilgilerini forma doldurur (README'de de listeli) */}
      {import.meta.env.DEV && (
        <div className="space-y-2 border-t border-line pt-4">
          <p className="text-small text-muted">
            Demo hesaplar (sadece geliştirme modunda görünür):
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <Button
                key={account.role}
                size="sm"
                variant="ghost"
                onClick={() => {
                  setValues({ email: account.email, password: account.password })
                  setErrors({})
                  setFormError('')
                }}
              >
                {ROLE_LABELS[account.role]}
              </Button>
            ))}
          </div>
        </div>
      )}
    </AuthCard>
  )
}
