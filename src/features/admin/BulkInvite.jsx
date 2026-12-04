import { Copy, Upload } from 'lucide-react'
import { useId, useState } from 'react'
import { Button, Modal, Select, StatusTag, Textarea } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { ROLE_LABELS } from '../../utils/roles.js'
import {
  INVITABLE_ROLES,
  buildInviteLink,
  copyText,
  createInvites,
  parseInviteInput,
} from './invites.js'

const ROLE_OPTIONS = INVITABLE_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))
const MAX_FILE_SIZE = 200 * 1024 // 200 KB: binlerce satır için yeterli

function ResultList({ title, tone, children }) {
  return (
    <section className="space-y-2">
      <div className="flex items-center gap-2">
        <h3 className="font-bold">{title}</h3>
        <StatusTag label={String(children.length)} tone={tone} />
      </div>
      <ul className="max-h-48 divide-y divide-line overflow-y-auto rounded-input border border-line">
        {children}
      </ul>
    </section>
  )
}

/**
 * Toplu davet: e-postaları virgülle / alt alta yapıştır ya da CSV yükle.
 * CSV satırı "e-posta" veya "e-posta,rol" olabilir; rol yoksa seçilen varsayılan rol kullanılır.
 * <BulkInvite open={open} onClose={...} onInvited={(invites) => ...} />
 */
export default function BulkInvite({ open, onClose, onInvited }) {
  const { academyId, academy } = useAuth()
  const fileInputId = useId()
  const [text, setText] = useState('')
  const [role, setRole] = useState(INVITABLE_ROLES[0])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState(null)

  const reset = () => {
    setText('')
    setError('')
    setResult(null)
  }

  const handleClose = () => {
    if (saving) return
    reset()
    onClose()
  }

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = '' // aynı dosya tekrar seçilebilsin
    if (!file) return
    if (file.size > MAX_FILE_SIZE) {
      toast.error('Dosya çok büyük (en fazla 200 KB).')
      return
    }
    const content = await file.text()
    setText((prev) => (prev.trim() ? `${prev.trim()}\n${content}` : content))
    setError('')
    toast.success(`${file.name} eklendi`)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const entries = parseInviteInput(text, role)
    if (entries.length === 0) {
      setError('En az bir e-posta adresi yapıştır ya da CSV dosyası yükle.')
      return
    }

    setSaving(true)
    try {
      const next = await createInvites({ academyId, academyName: academy?.name, entries })
      setResult(next)
      if (next.created.length > 0) onInvited(next.created)
    } catch {
      setError('Davetler oluşturulamadı. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  const copyAllLinks = () =>
    copyText(
      result.created.map((invite) => `${invite.email}\t${buildInviteLink(invite.code)}`).join('\n'),
      'Tüm kayıt linkleri kopyalandı',
    )

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="lg"
      title={result ? 'Toplu davet sonucu' : 'Toplu davet'}
      description={
        result
          ? `${result.created.length} davet oluşturuldu · ${result.invalid.length} hatalı · ${result.skipped.length} atlandı`
          : 'E-postaları virgülle ya da alt alta yapıştır veya CSV dosyası yükle.'
      }
      footer={
        result ? (
          <>
            <Button variant="ghost" onClick={reset}>
              Yeni toplu davet
            </Button>
            <Button onClick={handleClose}>Tamam</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={handleClose} disabled={saving}>
              Vazgeç
            </Button>
            <Button type="submit" form="bulk-invite-form" loading={saving}>
              Davetleri oluştur
            </Button>
          </>
        )
      }
    >
      {result ? (
        <div className="space-y-5">
          {result.created.length > 0 && (
            <ResultList title="Oluşturulan davetler" tone="success">
              {result.created.map((invite) => (
                <li key={invite.email} className="flex flex-wrap items-center gap-x-3 px-3 py-2">
                  <span className="min-w-0 flex-1 truncate">{invite.email}</span>
                  <span className="text-small text-muted">{ROLE_LABELS[invite.role]}</span>
                  <code className="text-small font-bold">{invite.code}</code>
                </li>
              ))}
            </ResultList>
          )}

          {result.invalid.length > 0 && (
            <ResultList title="Hatalı e-postalar" tone="danger">
              {result.invalid.map((raw, index) => (
                <li key={`${raw}-${index}`} className="px-3 py-2 break-all">
                  {raw}
                </li>
              ))}
            </ResultList>
          )}

          {result.skipped.length > 0 && (
            <ResultList title="Atlananlar" tone="warning">
              {result.skipped.map(({ email, reason }, index) => (
                <li key={`${email}-${index}`} className="flex flex-wrap gap-x-3 px-3 py-2">
                  <span className="min-w-0 flex-1 truncate">{email}</span>
                  <span className="text-small text-muted">{reason}</span>
                </li>
              ))}
            </ResultList>
          )}

          {result.created.length > 0 && (
            <Button variant="secondary" size="sm" onClick={copyAllLinks}>
              <Copy size={16} aria-hidden="true" />
              Tüm kayıt linklerini kopyala
            </Button>
          )}
        </div>
      ) : (
        <form id="bulk-invite-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          <Textarea
            label="E-posta adresleri"
            rows={7}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              if (error) setError('')
            }}
            placeholder={'ayse@ornek.com, mehmet@ornek.com\nzeynep@ornek.com,mentor'}
            hint='CSV satırı "e-posta,rol" olabilir (rol: mentee / mentor).'
            error={error}
          />

          <div className="flex flex-wrap items-end gap-4">
            <Select
              label="Rolü belirtilmeyenler için"
              options={ROLE_OPTIONS}
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="min-w-48 flex-1"
            />
            <div>
              <input
                id={fileInputId}
                type="file"
                accept=".csv,.txt,text/csv,text/plain"
                onChange={handleFile}
                className="peer sr-only"
              />
              <label
                htmlFor={fileInputId}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-line px-5 font-bold hover:bg-page peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
              >
                <Upload size={18} aria-hidden="true" />
                CSV yükle
              </label>
            </div>
          </div>
        </form>
      )}
    </Modal>
  )
}
