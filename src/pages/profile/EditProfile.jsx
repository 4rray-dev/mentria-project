import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Card, FieldError, Input, Radio, Skeleton, Textarea } from '../../components/ui'
import AvatarPicker from '../../features/profile/AvatarPicker.jsx'
import TagInput from '../../features/profile/TagInput.jsx'
import {
  LEVELS,
  MAX_BIO_LENGTH,
  MAX_CAREER_GOAL_LENGTH,
  MAX_EXPERIENCE_YEARS,
  MAX_MENTEES_LIMIT,
  MAX_NAME_LENGTH,
  MAX_TEXT_LENGTH,
  normalizeSocialUrl,
  validateSocialUrl,
  validateWholeNumber,
} from '../../features/profile/profileFields.js'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import {
  createMenteeDetails,
  getMenteeDetails,
  updateMenteeDetails,
} from '../../services/menteeDetails.js'
import {
  createMentorDetails,
  getMentorDetails,
  updateMentorDetails,
} from '../../services/mentorDetails.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getProfileById, updateProfile } from '../../services/profiles.js'
import { ROLES } from '../../utils/roles.js'
import { focusFirstError } from '../../utils/validation.js'

// Hata olunca odaklanılacak alanlar (ekrandaki sırayla)
const FIELD_IDS = {
  firstName: 'profile-first-name',
  lastName: 'profile-last-name',
  bio: 'profile-bio',
  linkedin: 'profile-linkedin',
  github: 'profile-github',
  title: 'profile-title',
  company: 'profile-company',
  expertise: 'profile-expertise',
  experienceYears: 'profile-experience',
  maxMentees: 'profile-max-mentees',
  interests: 'profile-interests',
  level: `profile-level-${LEVELS[0].value}`,
  careerGoal: 'profile-career-goal',
}

const collator = new Intl.Collator('tr')
const uniqueSorted = (lists) => [...new Set(lists.flat())].sort(collator.compare)

/* ---------- Veri ---------- */

// Form için profil, role özel bilgiler, mevcut mentee sayısı ve etiket önerileri
async function loadForm(academyId, user) {
  const profile = await getProfileById(academyId, user.id)
  if (!profile) throw new Error('Profil bulunamadı')

  if (user.role === ROLES.MENTOR) {
    const [allDetails, accepted] = await Promise.all([
      getMentorDetails(academyId),
      getRequests(academyId, { mentor_id: user.id, status: 'accepted' }),
    ])
    return {
      profile,
      details: allDetails.find((item) => item.profile_id === user.id) ?? null,
      menteeCount: accepted.length,
      suggestions: uniqueSorted(allDetails.map((item) => item.expertise ?? [])),
    }
  }

  const allDetails = await getMenteeDetails(academyId)
  return {
    profile,
    details: allDetails.find((item) => item.profile_id === user.id) ?? null,
    menteeCount: 0,
    suggestions: uniqueSorted(allDetails.map((item) => item.interests ?? [])),
  }
}

// defaultMaxMentees: akademinin mentor varsayılan kontenjanı (Akademi Ayarları · FE-32);
// mentor kapasitesini henüz girmediyse alana bu sayı gelir
function toFormValues(profile, details, defaultMaxMentees) {
  return {
    avatarUrl: profile.avatar_url ?? null,
    firstName: profile.first_name ?? '',
    lastName: profile.last_name ?? '',
    linkedin: profile.linkedin_url ?? '',
    github: profile.github_url ?? '',
    bio: details?.bio ?? '',
    // Mentor
    title: details?.title ?? '',
    company: details?.company ?? '',
    expertise: details?.expertise ?? [],
    experienceYears: details?.experience_years != null ? String(details.experience_years) : '',
    maxMentees: String(details?.max_mentees ?? defaultMaxMentees ?? ''),
    // Mentee
    interests: details?.interests ?? [],
    level: details?.level ?? '',
    careerGoal: details?.career_goal ?? '',
  }
}

function validate(values, role, menteeCount) {
  const errors = {
    firstName: values.firstName.trim() ? undefined : 'Adını gir.',
    lastName: values.lastName.trim() ? undefined : 'Soyadını gir.',
    linkedin: validateSocialUrl(values.linkedin, 'linkedin'),
    github: validateSocialUrl(values.github, 'github'),
  }

  if (role === ROLES.MENTOR) {
    errors.title = values.title.trim() ? undefined : 'Ünvanını gir.'
    errors.expertise = values.expertise.length > 0 ? undefined : 'En az bir uzmanlık alanı ekle.'
    errors.experienceYears = validateWholeNumber(values.experienceYears, {
      min: 0,
      max: MAX_EXPERIENCE_YEARS,
      emptyMessage: 'Deneyim yılını gir.',
    })
    errors.maxMentees = validateWholeNumber(values.maxMentees, {
      min: 1,
      max: MAX_MENTEES_LIMIT,
      emptyMessage: 'Kapasiteni gir.',
    })
    if (!errors.maxMentees && Number(values.maxMentees) < menteeCount) {
      errors.maxMentees = `Şu an ${menteeCount} mentee'n var; kapasite bundan az olamaz.`
    }
  }

  if (role === ROLES.MENTEE) {
    errors.level = values.level ? undefined : 'Seviyeni seç.'
  }

  return errors
}

// Kayıt: profiles + rolün detay tablosu (kayıt yoksa oluşturulur)
async function saveProfile(academyId, user, values, details) {
  const profile = await updateProfile(academyId, user.id, {
    first_name: values.firstName.trim(),
    last_name: values.lastName.trim(),
    avatar_url: values.avatarUrl,
    linkedin_url: normalizeSocialUrl(values.linkedin, 'linkedin'),
    github_url: normalizeSocialUrl(values.github, 'github'),
  })

  const bio = values.bio.trim() || null
  if (user.role === ROLES.MENTOR) {
    const changes = {
      bio,
      title: values.title.trim(),
      company: values.company.trim() || null,
      expertise: values.expertise,
      experience_years: Number(values.experienceYears),
      max_mentees: Number(values.maxMentees),
    }
    if (details) await updateMentorDetails(academyId, details.id, changes)
    else await createMentorDetails(academyId, { profile_id: user.id, ...changes })
  } else {
    const changes = {
      bio,
      interests: values.interests,
      level: values.level,
      career_goal: values.careerGoal.trim() || null,
    }
    if (details) await updateMenteeDetails(academyId, details.id, changes)
    else await createMenteeDetails(academyId, { profile_id: user.id, ...changes })
  }

  return profile
}

/* ---------- Parçalar ---------- */

function FormSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      {[0, 1].map((key) => (
        <Card key={key} className="space-y-4">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </Card>
      ))}
    </div>
  )
}

function LevelField({ value, error, onChange }) {
  return (
    <fieldset className="space-y-2" aria-describedby={error ? 'profile-level-error' : undefined}>
      <legend className="text-small text-ink">
        Seviye
        <span className="ml-0.5 text-danger" aria-hidden="true">
          *
        </span>
      </legend>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {LEVELS.map((level) => (
          <Radio
            key={level.value}
            id={`profile-level-${level.value}`}
            name="level"
            value={level.value}
            label={level.label}
            checked={value === level.value}
            onChange={() => onChange(level.value)}
            aria-invalid={error ? true : undefined}
          />
        ))}
      </div>
      <FieldError id="profile-level-error">{error}</FieldError>
    </fieldset>
  )
}

/* ---------- Sayfa ---------- */

export default function EditProfile() {
  const { academyId, academy, currentUser, updateUser } = useAuth()
  const defaultMaxMentees = academy?.default_max_mentees
  const navigate = useNavigate()
  const isMentor = currentUser.role === ROLES.MENTOR

  const [form, setForm] = useState(null) // { details, menteeCount, suggestions }
  const [values, setValues] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let ignore = false
    loadForm(academyId, currentUser)
      .then((data) => {
        if (ignore) return
        setForm(data)
        setValues(toFormValues(data.profile, data.details, defaultMaxMentees))
      })
      .catch(() => {
        if (!ignore) toast.error('Profil yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId, currentUser, defaultMaxMentees])

  const title = <h1 className="text-h1">Profili düzenle</h1>

  if (!values) {
    return (
      <section className="space-y-6">
        {title}
        <FormSkeleton />
      </section>
    )
  }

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
    const nextErrors = validate(values, currentUser.role, form.menteeCount)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      focusFirstError(nextErrors, FIELD_IDS)
      return
    }

    setSaving(true)
    try {
      const profile = await saveProfile(academyId, currentUser, values, form.details)
      updateUser(profile)
      toast.success('Profilin güncellendi.')
      navigate('/profile')
    } catch {
      toast.error('Profil kaydedilemedi. Lütfen tekrar dene.')
      setSaving(false)
    }
  }

  const fullName = `${values.firstName} ${values.lastName}`.trim()

  return (
    <section className="space-y-6">
      {title}
      <p className="text-small text-muted">
        <span className="text-danger">*</span> ile işaretli alanlar zorunludur.
      </p>

      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-5">
          <h2 className="text-h3">Temel bilgiler</h2>
          <AvatarPicker
            name={fullName}
            value={values.avatarUrl}
            onChange={(url) => setField('avatarUrl', url)}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Ad"
              required
              maxLength={MAX_NAME_LENGTH}
              autoComplete="given-name"
              {...bind('firstName')}
            />
            <Input
              label="Soyad"
              required
              maxLength={MAX_NAME_LENGTH}
              autoComplete="family-name"
              {...bind('lastName')}
            />
          </div>
          <Input
            id="profile-email"
            label="E-posta"
            value={currentUser.email}
            hint="E-posta adresi değiştirilemez."
            disabled
          />
          <Textarea
            label="Kısa bio"
            rows={4}
            maxLength={MAX_BIO_LENGTH}
            hint={`Kendini birkaç cümleyle anlat · ${values.bio.length} / ${MAX_BIO_LENGTH}`}
            {...bind('bio')}
          />
        </Card>

        <Card className="space-y-5">
          <h2 className="text-h3">Bağlantılar</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="LinkedIn"
              type="url"
              inputMode="url"
              placeholder="https://www.linkedin.com/in/kullanici"
              {...bind('linkedin')}
            />
            <Input
              label="GitHub"
              type="url"
              inputMode="url"
              placeholder="https://github.com/kullanici"
              {...bind('github')}
            />
          </div>
        </Card>

        {isMentor ? (
          <Card className="space-y-5">
            <h2 className="text-h3">Mentor bilgileri</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Ünvan"
                required
                maxLength={MAX_TEXT_LENGTH}
                placeholder="ör. Kıdemli Frontend Geliştirici"
                {...bind('title')}
              />
              <Input
                label="Şirket"
                maxLength={MAX_TEXT_LENGTH}
                autoComplete="organization"
                {...bind('company')}
              />
            </div>
            <TagInput
              id={FIELD_IDS.expertise}
              label="Uzmanlık alanları"
              required
              value={values.expertise}
              onChange={(tags) => setField('expertise', tags)}
              suggestions={form.suggestions}
              error={errors.expertise}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Deneyim (yıl)"
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_EXPERIENCE_YEARS}
                required
                {...bind('experienceYears')}
              />
              <Input
                label="Maksimum mentee kapasitesi"
                type="number"
                inputMode="numeric"
                min={Math.max(1, form.menteeCount)}
                max={MAX_MENTEES_LIMIT}
                required
                hint={`Şu an ${form.menteeCount} mentee'n var.`}
                {...bind('maxMentees')}
              />
            </div>
          </Card>
        ) : (
          <Card className="space-y-5">
            <h2 className="text-h3">Mentee bilgileri</h2>
            <TagInput
              id={FIELD_IDS.interests}
              label="İlgi alanları"
              value={values.interests}
              onChange={(tags) => setField('interests', tags)}
              suggestions={form.suggestions}
              error={errors.interests}
            />
            <LevelField
              value={values.level}
              error={errors.level}
              onChange={(level) => setField('level', level)}
            />
            <Textarea
              label="Kariyer hedefi"
              rows={3}
              maxLength={MAX_CAREER_GOAL_LENGTH}
              placeholder="ör. Bir yıl içinde junior frontend geliştirici olarak işe başlamak"
              hint={`${values.careerGoal.length} / ${MAX_CAREER_GOAL_LENGTH}`}
              {...bind('careerGoal')}
            />
          </Card>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <Link
            to="/profile"
            className="inline-flex h-11 items-center rounded-full px-6 font-bold text-ink transition hover:bg-line focus-ring"
          >
            Vazgeç
          </Link>
          <Button type="submit" loading={saving}>
            Kaydet
          </Button>
        </div>
      </form>
    </section>
  )
}
