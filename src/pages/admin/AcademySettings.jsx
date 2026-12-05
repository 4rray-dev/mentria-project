import { useEffect, useState } from 'react'
import { Button, Card, Skeleton } from '../../components/ui'
import AcademyFields from '../../features/academies/AcademyFields.jsx'
import {
  ACADEMY_FIELD_IDS,
  hasErrors,
  isNameTaken,
  toAcademyFormValues,
  toAcademyRecord,
  validateAcademyForm,
} from '../../features/academies/academyBranding.js'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getAcademy, getAllAcademies, updateAcademy } from '../../services/academies.js'
import { focusFirstError } from '../../utils/validation.js'

function SettingsSkeleton() {
  return (
    <Card className="space-y-5" aria-busy="true">
      <Skeleton className="size-16 rounded-input" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-40" />
    </Card>
  )
}

/** Akademi Ayarları (/admin/settings): logo, ad, ana renk, mentor varsayılan kontenjanı */
export default function AcademySettings() {
  const { academyId, updateAcademy: updateSessionAcademy } = useAuth()
  const [values, setValues] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let ignore = false
    getAcademy(academyId)
      .then((academy) => {
        if (!ignore) setValues(toAcademyFormValues(academy))
      })
      .catch(() => {
        if (!ignore) toast.error('Akademi bilgileri yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId])

  const setField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateAcademyForm(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) {
      focusFirstError(nextErrors, ACADEMY_FIELD_IDS)
      return
    }

    setSaving(true)
    try {
      // Akademi adı platformda benzersiz olmalı
      if (isNameTaken(await getAllAcademies(), values.name, academyId)) {
        setErrors({ name: 'Bu adla başka bir akademi var.' })
        focusFirstError({ name: true }, ACADEMY_FIELD_IDS)
        return
      }
      const academy = await updateAcademy(academyId, toAcademyRecord(values))
      // Üst bardaki logo ve ad, menü rengi hemen güncellenir
      updateSessionAcademy(academy)
      setValues(toAcademyFormValues(academy))
      toast.success('Akademi ayarları kaydedildi.')
    } catch {
      toast.error('Ayarlar kaydedilemedi. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-h1">Akademi Ayarları</h1>
        <p className="text-muted">Logo, ad ve renk akademindeki herkesin arayüzünde görünür.</p>
      </header>

      {!values ? (
        <SettingsSkeleton />
      ) : (
        <Card as="form" noValidate onSubmit={handleSubmit} className="space-y-6">
          <AcademyFields values={values} errors={errors} onChange={setField} />
          <div className="flex justify-end border-t border-line pt-5">
            <Button type="submit" loading={saving}>
              Kaydet
            </Button>
          </div>
        </Card>
      )}
    </section>
  )
}
