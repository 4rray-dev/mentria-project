import { useState } from 'react'
import {
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  PasswordInput,
  Textarea,
  ThemeToggle,
} from '../components/ui'
import { categoriesForRole } from '../features/notifications/notificationTypes.js'
import { useAuth } from '../hooks/useAuth.js'
import { toast } from '../hooks/useToast.js'
import { updatePassword } from '../services/auth.js'
import { notify } from '../services/notifications.js'
import { getProfiles, updateProfile } from '../services/profiles.js'
import { ROLES, ROLE_LABELS } from '../utils/roles.js'
import { focusFirstError, validateNewPassword } from '../utils/validation.js'

const FREEZE_ROLES = [ROLES.MENTOR, ROLES.MENTEE]
const MAX_REASON_LENGTH = 500
const dateLabel = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeStyle: 'short' })

function Section({ id, title, description, children }) {
  return (
    <Card as="section" aria-labelledby={id} className="space-y-4">
      <div className="space-y-1">
        <h2 id={id} className="text-h3">
          {title}
        </h2>
        {description && <p className="text-small text-muted">{description}</p>}
      </div>
      {children}
    </Card>
  )
}

/* ---------- Bildirim tercihleri ---------- */

function NotificationPreferences({ user, onSaved }) {
  const { academyId } = useAuth()
  const categories = categoriesForRole(user.role)
  const [savingKey, setSavingKey] = useState(null)
  const [preferences, setPreferences] = useState(() => user.notification_preferences ?? {})

  const toggle = async (key, enabled) => {
    const previous = preferences
    const next = { ...preferences, [key]: enabled }
    setPreferences(next)
    setSavingKey(key)
    try {
      const updated = await updateProfile(academyId, user.id, { notification_preferences: next })
      onSaved(updated)
      toast.success('Bildirim tercihin kaydedildi.')
    } catch {
      setPreferences(previous)
      toast.error('Tercih kaydedilemedi. Lütfen tekrar dene.')
    } finally {
      setSavingKey(null)
    }
  }

  return (
    <Section
      id="settings-notifications"
      title="Bildirim tercihleri"
      description="Kapattığın türlerde uygulama içinde bildirim almazsın."
    >
      <div className="space-y-4">
        {categories.map((category) => (
          <Checkbox
            key={category.key}
            id={`notify-${category.key}`}
            label={category.label}
            hint={category.hint}
            checked={preferences[category.key] !== false}
            disabled={savingKey !== null}
            onChange={(event) => toggle(category.key, event.target.checked)}
          />
        ))}
      </div>
    </Section>
  )
}

/* ---------- Şifre değiştirme ---------- */

const PASSWORD_IDS = {
  current: 'password-current',
  next: 'password-new',
  confirm: 'password-confirm',
}
const EMPTY_PASSWORDS = { current: '', next: '', confirm: '' }

function PasswordForm({ email }) {
  const [values, setValues] = useState(EMPTY_PASSWORDS)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const bind = (field) => ({
    id: PASSWORD_IDS[field],
    value: values[field],
    error: errors[field],
    onChange: (event) => {
      setValues((prev) => ({ ...prev, [field]: event.target.value }))
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
    },
  })

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {
      current: values.current ? undefined : 'Mevcut şifreni gir.',
      next:
        validateNewPassword(values.next) ??
        (values.next === values.current ? 'Yeni şifre mevcut şifrenden farklı olmalı.' : undefined),
      confirm: !values.confirm
        ? 'Yeni şifreni tekrar gir.'
        : values.confirm !== values.next
          ? 'Şifreler eşleşmiyor.'
          : undefined,
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      focusFirstError(nextErrors, PASSWORD_IDS)
      return
    }

    setSaving(true)
    try {
      await updatePassword({ email, currentPassword: values.current, newPassword: values.next })
      setValues(EMPTY_PASSWORDS)
      toast.success('Şifren değiştirildi. Bir sonraki girişte yeni şifreni kullan.')
    } catch (error) {
      const message = error.message || 'Şifre değiştirilemedi. Lütfen tekrar dene.'
      const field = /mevcut/i.test(message) ? 'current' : 'next'
      setErrors({ [field]: message })
      focusFirstError({ [field]: message }, PASSWORD_IDS)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Section
      id="settings-password"
      title="Şifre değiştir"
      description="Yeni şifren en az 8 karakter olmalı."
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        {/* Şifre yöneticileri için gizli kullanıcı adı alanı */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <PasswordInput
          label="Mevcut şifre"
          required
          autoComplete="current-password"
          {...bind('current')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput
            label="Yeni şifre"
            required
            autoComplete="new-password"
            {...bind('next')}
          />
          <PasswordInput
            label="Yeni şifre (tekrar)"
            required
            autoComplete="new-password"
            {...bind('confirm')}
          />
        </div>
        <Button type="submit" loading={saving}>
          Şifreyi değiştir
        </Button>
      </form>
    </Section>
  )
}

/* ---------- Hesabı dondurma talebi ---------- */

function FreezeRequest({ user, onSaved }) {
  const { academyId } = useAuth()
  const [reason, setReason] = useState('')
  const [confirming, setConfirming] = useState(null) // 'send' | 'cancel'
  const [saving, setSaving] = useState(false)
  const requestedAt = user.freeze_requested_at

  const sendRequest = async () => {
    setSaving(true)
    try {
      const updated = await updateProfile(academyId, user.id, {
        freeze_requested_at: new Date().toISOString(),
        freeze_reason: reason.trim() || null,
      })
      // Akademi yöneticilerine bildirim
      const admins = (await getProfiles(academyId)).filter(
        (profile) => profile.role === ROLES.ACADEMY_ADMIN,
      )
      await Promise.all(
        admins.map((admin) =>
          notify(academyId, {
            user_id: admin.id,
            type: 'account_freeze_request',
            message: `${user.first_name} ${user.last_name} (${ROLE_LABELS[user.role]}) hesabını dondurma talebinde bulundu.`,
          }),
        ),
      )
      onSaved(updated)
      setReason('')
      toast.success('Dondurma talebin akademi yöneticine iletildi.')
    } catch {
      toast.error('Talep gönderilemedi. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
      setConfirming(null)
    }
  }

  const cancelRequest = async () => {
    setSaving(true)
    try {
      const updated = await updateProfile(academyId, user.id, {
        freeze_requested_at: null,
        freeze_reason: null,
      })
      onSaved(updated)
      toast.success('Dondurma talebin geri çekildi.')
    } catch {
      toast.error('Talep geri çekilemedi. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
      setConfirming(null)
    }
  }

  return (
    <Section
      id="settings-freeze"
      title="Hesabı dondur"
      description="Bir süre ara vermek istersen akademi yöneticinden hesabını dondurmasını isteyebilirsin. Dondurulan hesapla giriş yapılamaz; yönetici istediğinde yeniden açar."
    >
      {requestedAt ? (
        <div className="space-y-3">
          <p role="status" className="rounded-input bg-warning/15 px-4 py-3 text-small">
            Dondurma talebin {dateLabel.format(new Date(requestedAt))} tarihinde akademi yöneticine
            iletildi.
            {user.freeze_reason && (
              <>
                <br />
                <span className="text-muted">Gerekçe: {user.freeze_reason}</span>
              </>
            )}
          </p>
          <Button variant="ghost" onClick={() => setConfirming('cancel')} disabled={saving}>
            Talebi geri çek
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <Textarea
            id="freeze-reason"
            label="Gerekçe (opsiyonel)"
            rows={3}
            maxLength={MAX_REASON_LENGTH}
            hint={`${reason.length} / ${MAX_REASON_LENGTH}`}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <Button variant="danger" onClick={() => setConfirming('send')} disabled={saving}>
            Dondurma talebi gönder
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={confirming !== null}
        title={
          confirming === 'cancel' ? 'Talep geri çekilsin mi?' : 'Dondurma talebi gönderilsin mi?'
        }
        description={
          confirming === 'cancel'
            ? 'Dondurma talebin iptal edilir; hesabın açık kalır.'
            : 'Talebin akademi yöneticine iletilir. Yönetici onaylayınca hesabınla giriş yapılamaz.'
        }
        confirmLabel={confirming === 'cancel' ? 'Geri çek' : 'Talebi gönder'}
        tone={confirming === 'cancel' ? 'primary' : 'danger'}
        loading={saving}
        onConfirm={confirming === 'cancel' ? cancelRequest : sendRequest}
        onCancel={() => setConfirming(null)}
      />
    </Section>
  )
}

/* ---------- Sayfa ---------- */

export default function Settings() {
  const { currentUser, updateUser } = useAuth()
  const showPreferences = categoriesForRole(currentUser.role).length > 0

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-h1">Ayarlar</h1>
        <p className="text-muted">Görünüm, bildirimler ve hesap güvenliği</p>
      </header>

      <Section id="settings-theme" title="Görünüm" description="Uygulamanın temasını seç.">
        <ThemeToggle showLabels />
      </Section>

      {showPreferences && <NotificationPreferences user={currentUser} onSaved={updateUser} />}

      <PasswordForm email={currentUser.email} />

      {FREEZE_ROLES.includes(currentUser.role) && (
        <FreezeRequest user={currentUser} onSaved={updateUser} />
      )}
    </section>
  )
}
