import { Copy } from 'lucide-react'
import { useState } from 'react'
import { Button, Input, Modal, Select } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth.js'
import { ROLE_LABELS } from '../../utils/roles.js'
import { validateEmail } from '../../utils/validation.js'
import {
  INVITABLE_ROLES,
  buildInviteLink,
  copyText,
  createInvites,
  normalizeEmail,
} from './invites.js'

const ROLE_OPTIONS = INVITABLE_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))
const EMPTY_FORM = { email: '', role: INVITABLE_ROLES[0] }

/**
 * Tekli davet: e-posta + rol → davet kodu ve kayıt linki.
 * <InviteModal open={open} onClose={...} onInvited={(invites) => ...} />
 */
export default function InviteModal({ open, onClose, onInvited }) {
  const { academyId, academy } = useAuth()
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [invite, setInvite] = useState(null)

  const reset = () => {
    setForm(EMPTY_FORM)
    setError('')
    setInvite(null)
  }

  const handleClose = () => {
    if (saving) return
    reset()
    onClose()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const emailError = validateEmail(form.email)
    if (emailError) {
      setError(emailError)
      return
    }

    setSaving(true)
    try {
      const { created, invalid, skipped } = await createInvites({
        academyId,
        academyName: academy?.name,
        entries: [{ raw: form.email, email: normalizeEmail(form.email), role: form.role }],
      })
      if (created.length === 1) {
        setInvite(created[0])
        onInvited(created)
      } else if (skipped.length > 0) {
        setError(skipped[0].reason + '.')
      } else if (invalid.length > 0) {
        setError('Geçerli bir e-posta adresi gir (ör. ad@ornek.com).')
      }
    } catch {
      setError('Davet oluşturulamadı. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  const link = invite ? buildInviteLink(invite.code) : ''

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={invite ? 'Davet oluşturuldu' : 'Kullanıcı davet et'}
      description={
        invite
          ? `${invite.email} · ${ROLE_LABELS[invite.role]}`
          : 'Davet edilen kişi, kodla kayıt olunca akademine katılır.'
      }
      footer={
        invite ? (
          <>
            <Button variant="ghost" onClick={reset}>
              Yeni davet
            </Button>
            <Button onClick={handleClose}>Tamam</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={handleClose} disabled={saving}>
              Vazgeç
            </Button>
            <Button type="submit" form="invite-form" loading={saving}>
              Davet oluştur
            </Button>
          </>
        )
      }
    >
      {invite ? (
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-small text-muted">Davet kodu</p>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-input bg-page p-4">
              <span className="font-mono text-h2 tracking-wider">{invite.code}</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => copyText(invite.code, 'Davet kodu kopyalandı')}
              >
                <Copy size={16} aria-hidden="true" />
                Kodu kopyala
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Input
              label="Kayıt linki"
              value={link}
              readOnly
              onFocus={(event) => event.target.select()}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyText(link, 'Kayıt linki kopyalandı')}
            >
              <Copy size={16} aria-hidden="true" />
              Linki kopyala
            </Button>
          </div>

          <p className="text-small text-muted">
            E-posta gönderimi Supabase ile gelecek. Şimdilik kodu ya da linki kişiye kendin ilet.
          </p>
        </div>
      ) : (
        <form id="invite-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="E-posta"
            type="email"
            autoComplete="off"
            value={form.email}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, email: event.target.value }))
              if (error) setError('')
            }}
            error={error}
            required
          />
          <Select
            label="Rol"
            options={ROLE_OPTIONS}
            value={form.role}
            onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
          />
        </form>
      )}
    </Modal>
  )
}
