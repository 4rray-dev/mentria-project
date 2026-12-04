import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Input } from '../../components/ui'
import AuthCard from '../../features/auth/AuthCard.jsx'
import FormAlert from '../../features/auth/FormAlert.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getInvitationByCode } from '../../services/auth.js'
import { ROLE_LABELS, getHomePath } from '../../utils/roles.js'
import {
  MIN_PASSWORD_LENGTH,
  focusFirstError,
  validateEmail,
  validateNewPassword,
} from '../../utils/validation.js'

const FIELD_IDS = {
  code: 'register-code',
  firstName: 'register-first-name',
  lastName: 'register-last-name',
  email: 'register-email',
  password: 'register-password',
  passwordConfirm: 'register-password-confirm',
}

const INVALID_CODE = 'Davet kodu geçersiz veya kullanılmış.'

function validate(values, invitation) {
  return {
    code: !values.code.trim()
      ? 'Davet kodunu gir.'
      : invitation.status === 'invalid'
        ? INVALID_CODE
        : undefined,
    firstName: values.firstName.trim() ? undefined : 'Adını gir.',
    lastName: values.lastName.trim() ? undefined : 'Soyadını gir.',
    email: validateEmail(values.email),
    password: validateNewPassword(values.password),
    passwordConfirm: !values.passwordConfirm
      ? 'Şifreni tekrar gir.'
      : values.passwordConfirm !== values.password
        ? 'Şifreler eşleşmiyor.'
        : undefined,
  }
}

// Davet kontrolünün sonucunu forma uygular (React'in state setter'ları ile)
function applyInvitation(result, { setInvitation, setErrors, setValues }) {
  if (!result) {
    setInvitation({ status: 'invalid' })
    setErrors((prev) => ({ ...prev, code: INVALID_CODE }))
    return
  }
  setInvitation({ status: 'valid', ...result })
  setErrors((prev) => ({ ...prev, code: undefined }))
  // Davet belirli bir e-postaya gönderildiyse ve alan boşsa e-postayı doldur
  if (result.email) setValues((prev) => (prev.email ? prev : { ...prev, email: result.email }))
}

// Servisten gelen hata mesajı hangi alana ait?
function mapServerError(message) {
  if (/davet kodu/i.test(message)) return { code: message }
  if (/e-posta/i.test(message)) return { email: message }
  if (/şifre/i.test(message)) return { password: message }
  return null
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const codeFromLink = searchParams.get('code') ?? ''

  const [values, setValues] = useState({
    code: codeFromLink,
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    passwordConfirm: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  // Davet kontrolü: idle | checking | valid | invalid
  const [invitation, setInvitation] = useState({ status: codeFromLink ? 'checking' : 'idle' })

  // Davet bağlantısıyla gelindiyse kodu hemen kontrol et
  useEffect(() => {
    if (!codeFromLink) return undefined
    let ignore = false
    getInvitationByCode(codeFromLink).then((result) => {
      if (!ignore) applyInvitation(result, { setInvitation, setErrors, setValues })
    })
    return () => {
      ignore = true
    }
  }, [codeFromLink])

  const checkCode = async () => {
    const code = values.code.trim()
    if (!code || invitation.status === 'valid') return
    setInvitation({ status: 'checking' })
    const result = await getInvitationByCode(code)
    applyInvitation(result, { setInvitation, setErrors, setValues })
  }

  const update = (field) => (event) => {
    const { value } = event.target
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
    if (field === 'code') setInvitation({ status: 'idle' })
    if (formError) setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate(values, invitation)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      focusFirstError(nextErrors, FIELD_IDS)
      return
    }

    setSubmitting(true)
    setFormError('')
    try {
      const user = await register({
        code: values.code,
        first_name: values.firstName,
        last_name: values.lastName,
        email: values.email,
        password: values.password,
      })
      toast.success(`Hoş geldin, ${user.first_name}! Hesabın oluşturuldu.`)
      navigate(getHomePath(user.role), { replace: true })
    } catch (error) {
      const fieldError = mapServerError(error.message)
      if (fieldError) {
        setErrors((prev) => ({ ...prev, ...fieldError }))
        focusFirstError(fieldError, FIELD_IDS)
      } else {
        setFormError(error.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      icon="graduation-cap"
      title="Kayıt ol"
      description="Akademinden gelen davet koduyla hesabını oluştur."
      footer={
        <>
          Zaten hesabın var mı?{' '}
          <Link to="/login" className="link">
            Giriş yap
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormAlert>{formError}</FormAlert>

        <div className="space-y-2">
          <Input
            id={FIELD_IDS.code}
            label="Davet kodu"
            placeholder="KUZEY-AB12"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={values.code}
            onChange={update('code')}
            onBlur={checkCode}
            error={errors.code}
            hint="Davet e-postasındaki kod. Bağlantıyla geldiysen otomatik dolar."
            required
          />
          <p aria-live="polite" className="text-small">
            {invitation.status === 'checking' && (
              <span className="text-muted">Davet kontrol ediliyor…</span>
            )}
            {invitation.status === 'valid' && (
              <span className="flex items-center gap-2 rounded-input bg-success/15 px-3 py-2 text-ink">
                <span className="size-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
                {invitation.academyName} · {ROLE_LABELS[invitation.role]} olarak davet edildin
              </span>
            )}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id={FIELD_IDS.firstName}
            label="Ad"
            autoComplete="given-name"
            value={values.firstName}
            onChange={update('firstName')}
            error={errors.firstName}
            required
          />
          <Input
            id={FIELD_IDS.lastName}
            label="Soyad"
            autoComplete="family-name"
            value={values.lastName}
            onChange={update('lastName')}
            error={errors.lastName}
            required
          />
        </div>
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
          hint="Davetin gönderildiği e-posta adresi"
          required
        />
        <Input
          id={FIELD_IDS.password}
          label="Şifre"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={update('password')}
          error={errors.password}
          hint={`En az ${MIN_PASSWORD_LENGTH} karakter`}
          required
        />
        <Input
          id={FIELD_IDS.passwordConfirm}
          label="Şifre (tekrar)"
          type="password"
          autoComplete="new-password"
          value={values.passwordConfirm}
          onChange={update('passwordConfirm')}
          error={errors.passwordConfirm}
          required
        />
        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Hesabımı oluştur
        </Button>
      </form>
    </AuthCard>
  )
}
