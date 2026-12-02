import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Input } from '../../components/ui'
import AuthCard from '../../features/auth/AuthCard.jsx'
import FormAlert from '../../features/auth/FormAlert.jsx'
import { resetPasswordForEmail } from '../../services/auth.js'
import { validateEmail } from '../../utils/validation.js'

const EMAIL_ID = 'forgot-email'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState()
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const emailError = validateEmail(email)
    setError(emailError)
    if (emailError) {
      document.getElementById(EMAIL_ID)?.focus()
      return
    }

    setSubmitting(true)
    setFormError('')
    try {
      await resetPasswordForEmail(email)
      setSentTo(email.trim())
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const backToLogin = (
    <Link to="/login" className="link">
      Girişe dön
    </Link>
  )

  if (sentTo) {
    return (
      <AuthCard icon="envelope" title="E-postanı kontrol et" footer={backToLogin}>
        <div role="status" className="space-y-4 text-center">
          <p>
            <strong className="break-all">{sentTo}</strong> adresine kayıtlı bir hesap varsa,
            şifreni sıfırlaman için bir bağlantı gönderdik.
          </p>
          <p className="text-small text-muted">
            E-posta birkaç dakika içinde gelmezse spam klasörüne bak.
          </p>
          <Button
            variant="ghost"
            onClick={() => {
              setSentTo(null)
              setEmail('')
            }}
          >
            Başka bir e-posta dene
          </Button>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      icon="locked"
      title="Şifremi unuttum"
      description="Hesabının e-posta adresini yaz, şifreni sıfırlaman için bir bağlantı gönderelim."
      footer={backToLogin}
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormAlert>{formError}</FormAlert>
        <Input
          id={EMAIL_ID}
          label="E-posta"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="ad@ornek.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (error) setError(undefined)
          }}
          error={error}
          required
        />
        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Sıfırlama bağlantısı gönder
        </Button>
      </form>
    </AuthCard>
  )
}
