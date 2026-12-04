import { ArrowLeft, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button, Card, EmptyState, Icon3D, Input, Skeleton } from '../../components/ui'
import AcademyFields from '../../features/academies/AcademyFields.jsx'
import {
  ACADEMY_FIELD_IDS,
  ACADEMY_STATUS,
  hasErrors,
  isNameTaken,
  toAcademyFormValues,
  toAcademyRecord,
  validateAcademyForm,
} from '../../features/academies/academyBranding.js'
import {
  buildInviteLink,
  checkAdminInviteEmail,
  copyText,
  createAdminInvite,
} from '../../features/admin/invites.js'
import { toast } from '../../hooks/useToast.js'
import {
  createAcademy,
  getAcademy,
  getAllAcademies,
  updateAcademy,
} from '../../services/academies.js'
import { findAcrossAcademies } from '../../services/db.js'
import { ROLES } from '../../utils/roles.js'
import { focusFirstError, validateEmail } from '../../utils/validation.js'

const FIELD_IDS = { ...ACADEMY_FIELD_IDS, adminEmail: 'academy-admin-email' }
const fullName = (profile) => `${profile.first_name} ${profile.last_name}`

/* ---------- Veri ---------- */

// Düzenleme: akademi + yöneticileri + bekleyen yönetici davetleri
async function loadAcademy(id) {
  const [academy, admins, invites] = await Promise.all([
    getAcademy(id),
    findAcrossAcademies('profiles', { academy_id: id, role: ROLES.ACADEMY_ADMIN }),
    findAcrossAcademies('invitations', { academy_id: id, role: ROLES.ACADEMY_ADMIN }),
  ])
  return academy ? { academy, admins, invites } : null
}

/* ---------- Parçalar ---------- */

// Davet kodu + kayıt linki, kopyalama butonlarıyla
function InviteCode({ invite }) {
  const link = buildInviteLink(invite.code)
  return (
    <div className="space-y-3 rounded-input bg-page p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-small text-muted">{invite.email}</p>
          <p className="font-mono text-h2 tracking-wider">{invite.code}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => copyText(invite.code, 'Davet kodu kopyalandı')}
          >
            <Copy size={16} aria-hidden="true" />
            Kodu kopyala
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copyText(link, 'Kayıt linki kopyalandı')}
          >
            <Copy size={16} aria-hidden="true" />
            Linki kopyala
          </Button>
        </div>
      </div>
      <p className="truncate text-small text-muted" title={link}>
        {link}
      </p>
    </div>
  )
}

function CreatedCard({ academy, invite, onCreateAnother }) {
  return (
    <Card className="space-y-5">
      <div className="flex items-center gap-3">
        <Icon3D name="party-popper" size={48} alt="" />
        <div>
          <h2 className="text-h2">{academy.name} oluşturuldu</h2>
          <p className="text-muted">Yönetici bu kodla kayıt olunca akademinin yöneticisi olur.</p>
        </div>
      </div>
      <InviteCode invite={invite} />
      <p className="text-small text-muted">
        E-posta gönderimi Supabase ile gelecek. Şimdilik kodu ya da linki yöneticiye kendin ilet.
      </p>
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-5">
        <Button variant="ghost" onClick={onCreateAnother}>
          Yeni akademi
        </Button>
        <Link
          to="/superadmin"
          className="inline-flex h-11 items-center rounded-full bg-brand px-6 font-bold text-on-brand focus-ring"
        >
          Akademilere dön
        </Link>
      </div>
    </Card>
  )
}

// Düzenlemede: yöneticiler, bekleyen davetler; hiç yönetici yoksa yeni davet formu
function AdminsCard({ academy, admins, invites, onInvited }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleInvite = async (event) => {
    event.preventDefault()
    const formatError = validateEmail(email)
    if (formatError) {
      setError(formatError)
      return
    }
    setSaving(true)
    try {
      const invite = await createAdminInvite({
        academyId: academy.id,
        academyName: academy.name,
        email,
      })
      setEmail('')
      setError('')
      onInvited(invite)
      toast.success('Yönetici daveti oluşturuldu.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card as="section" className="space-y-4">
      <h2 className="text-h3">Yönetici</h2>
      {admins.length > 0 && (
        <ul className="divide-y divide-line">
          {admins.map((admin) => (
            <li key={admin.id} className="py-2">
              <p className="font-bold">{fullName(admin)}</p>
              <p className="text-small text-muted">{admin.email}</p>
            </li>
          ))}
        </ul>
      )}
      {invites.length > 0 && (
        <div className="space-y-2">
          <p className="text-small text-muted">Kayıt olmayı bekleyen davet</p>
          {invites.map((invite) => (
            <InviteCode key={invite.id} invite={invite} />
          ))}
        </div>
      )}
      {admins.length === 0 && invites.length === 0 && (
        <form noValidate onSubmit={handleInvite} className="flex flex-wrap items-start gap-3">
          <Input
            label="Yönetici e-postası"
            type="email"
            autoComplete="off"
            className="min-w-0 flex-1"
            value={email}
            error={error}
            hint="Akademinin yöneticisi yok. Davet oluştur, kodu yöneticiye ilet."
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError('')
            }}
          />
          <Button type="submit" loading={saving} className="sm:mt-6">
            Davet oluştur
          </Button>
        </form>
      )}
    </Card>
  )
}

function FormSkeleton() {
  return (
    <Card className="space-y-5" aria-busy="true">
      <Skeleton className="size-16 rounded-input" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-40" />
    </Card>
  )
}

/* ---------- Sayfa ---------- */

/** Yeni akademi (/superadmin/academies/new) ve akademi düzenleme (/superadmin/academies/:id) */
export default function AcademyForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()

  const [loaded, setLoaded] = useState(null) // düzenleme: { academy, admins, invites } · bulunamadı: false
  const [values, setValues] = useState(() =>
    isNew ? { ...toAcademyFormValues(null), adminEmail: '' } : null,
  )
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [created, setCreated] = useState(null) // { academy, invite }

  useEffect(() => {
    if (isNew) return undefined
    let ignore = false
    loadAcademy(id)
      .then((result) => {
        if (ignore) return
        setLoaded(result ?? false)
        if (result) setValues(toAcademyFormValues(result.academy))
      })
      .catch(() => {
        if (!ignore) toast.error('Akademi yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [id, isNew])

  const setField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const showErrors = (nextErrors) => {
    setErrors(nextErrors)
    focusFirstError(nextErrors, FIELD_IDS)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {
      ...validateAcademyForm(values),
      adminEmail: isNew ? validateEmail(values.adminEmail) : undefined,
    }
    if (hasErrors(nextErrors)) {
      showErrors(nextErrors)
      return
    }

    setSaving(true)
    try {
      if (isNameTaken(await getAllAcademies(), values.name, id)) {
        showErrors({ name: 'Bu adla başka bir akademi var.' })
        return
      }

      if (isNew) {
        // E-posta akademi oluşmadan kontrol edilir; sorun varsa yarım akademi kalmaz
        try {
          await checkAdminInviteEmail(values.adminEmail)
        } catch (err) {
          showErrors({ adminEmail: err.message })
          return
        }
        const academy = await createAcademy({
          ...toAcademyRecord(values),
          status: ACADEMY_STATUS.ACTIVE,
        })
        const invite = await createAdminInvite({
          academyId: academy.id,
          academyName: academy.name,
          email: values.adminEmail,
        })
        setCreated({ academy, invite })
        toast.success('Akademi oluşturuldu, yönetici daveti hazır.')
      } else {
        await updateAcademy(id, toAcademyRecord(values))
        toast.success('Akademi kaydedildi.')
        navigate('/superadmin')
      }
    } catch {
      toast.error('Akademi kaydedilemedi. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  const resetForm = () => {
    setCreated(null)
    setErrors({})
    setValues({ ...toAcademyFormValues(null), adminEmail: '' })
  }

  const title = isNew ? 'Yeni akademi' : 'Akademiyi düzenle'

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <Link to="/superadmin" className="link inline-flex items-center gap-1 text-small">
          <ArrowLeft size={14} aria-hidden="true" />
          Akademiler
        </Link>
        <h1 className="text-h1">{title}</h1>
      </header>

      {created ? (
        <CreatedCard
          academy={created.academy}
          invite={created.invite}
          onCreateAnother={resetForm}
        />
      ) : loaded === false ? (
        <Card>
          <EmptyState
            icon={<Icon3D name="magnifying-glass" size={64} alt="" />}
            title="Akademi bulunamadı"
            description="Silinmiş ya da adres hatalı olabilir."
          />
        </Card>
      ) : !values ? (
        <FormSkeleton />
      ) : (
        <>
          <Card as="form" noValidate onSubmit={handleSubmit} className="space-y-6">
            <AcademyFields values={values} errors={errors} onChange={setField} />

            {isNew && (
              <Input
                id={FIELD_IDS.adminEmail}
                label="Yönetici e-postası"
                type="email"
                required
                autoComplete="off"
                value={values.adminEmail}
                error={errors.adminEmail}
                hint="Bu adrese özel bir davet kodu oluşur; kişi kodla kayıt olunca akademi yöneticisi olur."
                onChange={(event) => setField('adminEmail', event.target.value)}
              />
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-5">
              <Button variant="ghost" onClick={() => navigate('/superadmin')} disabled={saving}>
                Vazgeç
              </Button>
              <Button type="submit" loading={saving}>
                {isNew ? 'Oluştur ve davet et' : 'Kaydet'}
              </Button>
            </div>
          </Card>

          {loaded && (
            <AdminsCard
              academy={loaded.academy}
              admins={loaded.admins}
              invites={loaded.invites}
              onInvited={(invite) =>
                setLoaded((prev) => ({ ...prev, invites: [...prev.invites, invite] }))
              }
            />
          )}
        </>
      )}
    </section>
  )
}
