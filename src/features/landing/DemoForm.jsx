import { useState } from 'react'
import { Button, Card, Checkbox, Icon3D, Input, Select, Textarea } from '../../components/ui'
import { toast } from '../../hooks/useToast.js'
import { createDemoRequest } from '../../services/demoRequests.js'
import { focusFirstError, validateEmail } from '../../utils/validation.js'
import { ACADEMY_SIZES } from './content.js'
import { SectionHeading } from './InfoSections.jsx'

const MAX_MESSAGE_LENGTH = 1000
const EMPTY = { name: '', email: '', academy: '', phone: '', size: '', message: '', consent: false }
const FIELD_IDS = {
  name: 'demo-name',
  email: 'demo-email',
  academy: 'demo-academy',
  phone: 'demo-phone',
  size: 'demo-size',
  consent: 'demo-consent',
}

// Türkiye numarası: 0 ile ya da +90 ile, boşluk / tire serbest → 10 haneli numara
function validatePhone(value) {
  const digits = value.replace(/[\s()-]/g, '')
  if (!digits) return undefined
  if (/^(\+90|0)?5\d{9}$/.test(digits) || /^(\+90|0)?[2-4]\d{9}$/.test(digits)) return undefined
  return 'Geçerli bir telefon numarası gir (ör. 0532 123 45 67).'
}

function validate(values) {
  return {
    name: values.name.trim().length >= 3 ? undefined : 'Adını ve soyadını gir.',
    email: validateEmail(values.email),
    academy: values.academy.trim() ? undefined : 'Akademi ya da kurum adını gir.',
    phone: validatePhone(values.phone),
    size: values.size ? undefined : 'Yaklaşık mentee sayısını seç.',
    consent: values.consent ? undefined : 'Devam etmek için onay vermelisin.',
  }
}

/** İletişim / demo talep formu: doğrulama + başarı mesajı */
export default function DemoForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sentTo, setSentTo] = useState(null) // başarıdan sonra e-posta

  const setField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }
  const bind = (field) => ({
    id: FIELD_IDS[field],
    value: values[field],
    error: errors[field],
    onChange: (event) => setField(field, event.target.value),
  })

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      focusFirstError(nextErrors, FIELD_IDS)
      return
    }

    setSending(true)
    try {
      await createDemoRequest({
        name: values.name.trim(),
        email: values.email.trim(),
        academy_name: values.academy.trim(),
        phone: values.phone.trim() || null,
        academy_size: values.size,
        message: values.message.trim() || null,
      })
      setSentTo(values.email.trim())
      setValues(EMPTY)
    } catch {
      toast.error('Talebin gönderilemedi. Lütfen tekrar dene.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section
      id="demo"
      aria-labelledby="demo-title"
      className="scroll-mt-20 border-t border-line bg-surface"
    >
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-16 md:px-8 md:py-24">
        <SectionHeading
          id="demo-title"
          eyebrow="İletişim"
          title="Demo talep et"
          description="Formu doldur; akademinin ihtiyaçlarını dinleyip MENTRIA’yı canlı olarak gösterelim."
        />

        <Card className="mx-auto max-w-2xl border border-line">
          {sentTo ? (
            <div role="status" className="flex flex-col items-center gap-4 py-6 text-center">
              <Icon3D name="party-popper" size={96} alt="" />
              <h3 className="text-h2">Talebin bize ulaştı!</h3>
              <p className="max-w-md text-muted">
                Teşekkürler. En kısa sürede <strong className="text-ink">{sentTo}</strong>{' '}
                adresinden seninle iletişime geçeceğiz.
              </p>
              <Button variant="secondary" onClick={() => setSentTo(null)}>
                Yeni talep gönder
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="space-y-5">
              <p className="text-small text-muted">
                <span className="text-danger">*</span> ile işaretli alanlar zorunludur.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Ad soyad"
                  required
                  autoComplete="name"
                  maxLength={80}
                  {...bind('name')}
                />
                <Input
                  label="E-posta"
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  {...bind('email')}
                />
                <Input
                  label="Akademi / kurum adı"
                  required
                  autoComplete="organization"
                  maxLength={120}
                  {...bind('academy')}
                />
                <Input
                  label="Telefon (opsiyonel)"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="0532 123 45 67"
                  {...bind('phone')}
                />
              </div>
              <Select
                label="Yaklaşık mentee sayısı"
                required
                placeholder="Seç"
                options={ACADEMY_SIZES}
                {...bind('size')}
              />
              <Textarea
                id="demo-message"
                label="Mesajın (opsiyonel)"
                rows={4}
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder="Programın hakkında kısaca bilgi verebilirsin."
                hint={`${values.message.length} / ${MAX_MESSAGE_LENGTH}`}
                value={values.message}
                onChange={(event) => setField('message', event.target.value)}
              />
              <Checkbox
                id={FIELD_IDS.consent}
                label="İletişim bilgilerimin bu demo talebi için kullanılmasını kabul ediyorum."
                checked={values.consent}
                error={errors.consent}
                onChange={(event) => setField('consent', event.target.checked)}
              />
              <Button type="submit" loading={sending} fullWidth>
                Gönder
              </Button>
            </form>
          )}
        </Card>
      </div>
    </section>
  )
}
