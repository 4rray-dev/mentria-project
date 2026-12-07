import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, PasswordInput } from '../../components/ui'
import AuthCard from '../../features/auth/AuthCard.jsx'
import FormAlert from '../../features/auth/FormAlert.jsx'
import { completePasswordReset, hasRecoverySession } from '../../services/auth.js'
import {
  MIN_PASSWORD_LENGTH,
  focusFirstError,
  validateNewPassword,
} from '../../utils/validation.js'

const FIELD_IDS = { password: 'reset-password', passwordConfirm: 'reset-password-confirm' }

function validate(values) {
  return {
    password: validateNewPassword(values.password),
    passwordConfirm: !values.passwordConfirm
      ? 'Şifreni tekrar gir.'
      : values.passwordConfirm !== values.password
        ? 'Şifreler eşleşmiyor.'
        : undefined,
  }
}

/**
 * Şifre sıfırlama e-postasındaki bağlantının açtığı sayfa.
 * Bağlantıdaki jetonu Supabase okur ve geçici bir oturum açar; kullanıcı yeni şifresini belirler.
 */
export default function ResetPassword() {
  // checking → ready (bağlantı geçerli) | invalid (süresi dolmuş / hatalı) | done
  const [status, setStatus] = useState('checking')
  const [values, setValues] = useState({ password: '', passwordConfirm: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let ignore = false
    hasRecoverySession()
      .then((valid) => {
        if (!ignore) setStatus(valid ? 'ready' : 'invalid')
      })
      .catch(() => {
        if (!ignore) setStatus('invalid')
      })
    return () => {
      ignore = true
    }
  }, [])

  const update = (field) => (event) => {
    const { value } = event.target
    setValues((prev) => ({ ...prev, [field]: value }))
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
    try {
      await completePasswordReset(values.password)
      setStatus('done')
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

  if (status === 'checking') {
    return (
      <AuthCard icon="locked" title="Bağlantı kontrol ediliyor" footer={backToLogin}>
        <p role="status" className="text-center text-muted">
          Lütfen bekle…
        </p>
      </AuthCard>
    )
  }

  if (status === 'invalid') {
    return (
      <AuthCard icon="locked" title="Bağlantı geçersiz" footer={backToLogin}>
        <div className="space-y-4 text-center">
          <p>Bu sıfırlama bağlantısının süresi dolmuş ya da daha önce kullanılmış.</p>
          <Link to="/forgot-password" className="link">
            Yeni bağlantı iste
          </Link>
        </div>
      </AuthCard>
    )
  }

  if (status === 'done') {
    return (
      <AuthCard icon="check-mark" title="Şifren değişti" footer={backToLogin}>
        <p role="status" className="text-center">
          Yeni şifrenle giriş yapabilirsin.
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      icon="locked"
      title="Yeni şifre belirle"
      description="Hesabın için yeni bir şifre yaz."
      footer={backToLogin}
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormAlert>{formError}</FormAlert>
        <PasswordInput
          id={FIELD_IDS.password}
          label="Yeni şifre"
          autoComplete="new-password"
          value={values.password}
          onChange={update('password')}
          error={errors.password}
          hint={`En az ${MIN_PASSWORD_LENGTH} karakter`}
          required
        />
        <PasswordInput
          id={FIELD_IDS.passwordConfirm}
          label="Yeni şifre (tekrar)"
          autoComplete="new-password"
          value={values.passwordConfirm}
          onChange={update('passwordConfirm')}
          error={errors.passwordConfirm}
          required
        />
        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Şifremi kaydet
        </Button>
      </form>
    </AuthCard>
  )
}
