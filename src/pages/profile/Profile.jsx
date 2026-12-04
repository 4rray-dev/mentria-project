import { ExternalLink, Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Avatar, Card, EmptyState, Icon3D, Skeleton } from '../../components/ui'
import { SOCIAL_SITES, levelLabel } from '../../features/profile/profileFields.js'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getMenteeDetails } from '../../services/menteeDetails.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getProfileById } from '../../services/profiles.js'
import { ROLES, ROLE_LABELS } from '../../utils/roles.js'

const OWN_PROFILE_ROLES = [ROLES.MENTOR, ROLES.MENTEE]
const EMPTY_TEXT = 'Henüz eklenmemiş.'

/* ---------- Veri ---------- */

// Başkasının profilini kim görebilir (docs/sayfa-haritasi.md · Bölüm 5):
// yönetici herkesi; mentee yalnızca mentorlarını; mentor yalnızca kendi mentee'lerini.
async function canView(academyId, viewer, target) {
  if (viewer.id === target.id) return true
  if (viewer.role === ROLES.ACADEMY_ADMIN || viewer.role === ROLES.SUPER_ADMIN) return true

  const pair =
    viewer.role === ROLES.MENTEE && target.role === ROLES.MENTOR
      ? { mentee_id: viewer.id, mentor_id: target.id }
      : viewer.role === ROLES.MENTOR && target.role === ROLES.MENTEE
        ? { mentor_id: viewer.id, mentee_id: target.id }
        : null
  if (!pair) return false

  const matches = await getRequests(academyId, { ...pair, status: 'accepted' })
  return matches.length > 0
}

// Profil + role özel bilgiler. { status: 'ok' | 'not-found' | 'forbidden', profile, details, menteeCount }
async function loadProfile(academyId, viewer, profileId) {
  const profile = academyId ? await getProfileById(academyId, profileId) : null
  if (!profile) return { status: 'not-found' }
  if (!(await canView(academyId, viewer, profile))) return { status: 'forbidden' }

  if (profile.role === ROLES.MENTOR) {
    const [details, accepted] = await Promise.all([
      getMentorDetails(academyId, { profile_id: profile.id }),
      getRequests(academyId, { mentor_id: profile.id, status: 'accepted' }),
    ])
    return { status: 'ok', profile, details: details[0] ?? null, menteeCount: accepted.length }
  }

  if (profile.role === ROLES.MENTEE) {
    const details = await getMenteeDetails(academyId, { profile_id: profile.id })
    return { status: 'ok', profile, details: details[0] ?? null }
  }

  return { status: 'ok', profile, details: null }
}

/* ---------- Parçalar ---------- */

function TagList({ tags, label }) {
  if (!tags?.length) return <p className="text-muted">{EMPTY_TEXT}</p>
  return (
    <ul className="flex flex-wrap gap-2" aria-label={label}>
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-line px-2.5 py-0.5 text-small text-ink">
          {tag}
        </li>
      ))}
    </ul>
  )
}

// Bilgi satırı: başlık + değer (değer yoksa "Henüz eklenmemiş.")
function InfoItem({ label, children }) {
  return (
    <div className="space-y-1.5">
      <dt className="text-small text-muted">{label}</dt>
      <dd>{children || <span className="text-muted">{EMPTY_TEXT}</span>}</dd>
    </div>
  )
}

function SocialLinks({ profile }) {
  const links = [
    { key: 'linkedin', url: profile.linkedin_url },
    { key: 'github', url: profile.github_url },
  ].filter((link) => link.url)
  if (links.length === 0) return null

  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Bağlantılar">
      {links.map(({ key, url }) => (
        <li key={key}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="link inline-flex items-center gap-1"
          >
            {SOCIAL_SITES[key].label}
            <ExternalLink size={14} aria-hidden="true" />
            <span className="sr-only">(yeni sekmede açılır)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

function MentorInfo({ details, menteeCount }) {
  return (
    <Card className="space-y-4">
      <h2 className="text-h3">Mentor bilgileri</h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        <InfoItem label="Uzmanlık alanları">
          {details?.expertise?.length > 0 && (
            <TagList tags={details.expertise} label="Uzmanlık alanları" />
          )}
        </InfoItem>
        <InfoItem label="Deneyim">
          {details?.experience_years != null && `${details.experience_years} yıl`}
        </InfoItem>
        <InfoItem label="Şirket">{details?.company}</InfoItem>
        <InfoItem label="Kontenjan">
          {details?.max_mentees != null && `${menteeCount} / ${details.max_mentees} mentee`}
        </InfoItem>
      </dl>
    </Card>
  )
}

function MenteeInfo({ details }) {
  return (
    <Card className="space-y-4">
      <h2 className="text-h3">Mentee bilgileri</h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        <InfoItem label="İlgi alanları">
          {details?.interests?.length > 0 && (
            <TagList tags={details.interests} label="İlgi alanları" />
          )}
        </InfoItem>
        <InfoItem label="Seviye">{levelLabel(details?.level)}</InfoItem>
        <InfoItem label="Kariyer hedefi">{details?.career_goal}</InfoItem>
      </dl>
    </Card>
  )
}

function ProfileSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Card className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </Card>
      <Card className="space-y-2">
        <Skeleton className="h-5 w-1/4" />
        <Skeleton className="h-4 w-2/3" />
      </Card>
    </div>
  )
}

/* ---------- Sayfa ---------- */

// /profile → kendi profilim · /profile/:id → başkasının profili (salt okunur)
export default function Profile() {
  const { id } = useParams()
  const { academyId, academy, currentUser } = useAuth()
  const profileId = id ?? currentUser.id
  const isOwn = profileId === currentUser.id
  const [result, setResult] = useState({ id: null })

  useEffect(() => {
    let ignore = false
    loadProfile(academyId, currentUser, profileId)
      .then((data) => {
        if (!ignore) setResult({ id: profileId, ...data })
      })
      .catch(() => {
        if (ignore) return
        toast.error('Profil yüklenemedi. Lütfen sayfayı yenile.')
        setResult({ id: profileId, status: 'not-found' })
      })
    return () => {
      ignore = true
    }
  }, [academyId, currentUser, profileId])

  // Kendi id'siyle gelen mentor / mentee kendi profil sayfasına yönlenir
  if (id && isOwn && OWN_PROFILE_ROLES.includes(currentUser.role)) {
    return <Navigate to="/profile" replace />
  }

  const canEdit = isOwn && OWN_PROFILE_ROLES.includes(currentUser.role)
  const header = (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-h1">{isOwn ? 'Profilim' : 'Profil'}</h1>
      {canEdit && (
        <Link
          to="/profile/edit"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 font-bold text-on-brand transition hover:brightness-95 focus-ring"
        >
          <Pencil size={16} aria-hidden="true" />
          Düzenle
        </Link>
      )}
    </header>
  )

  if (result.id !== profileId) {
    return (
      <section className="space-y-6">
        {header}
        <ProfileSkeleton />
      </section>
    )
  }

  if (result.status !== 'ok') {
    const forbidden = result.status === 'forbidden'
    return (
      <section className="space-y-6">
        {header}
        <Card>
          <EmptyState
            icon={<Icon3D name={forbidden ? 'locked' : 'magnifying-glass'} size={64} alt="" />}
            title={forbidden ? 'Bu profili görüntüleyemezsin' : 'Profil bulunamadı'}
            description={
              forbidden
                ? 'Yalnızca eşleştiğin kişilerin profillerini görebilirsin.'
                : 'Aradığın kullanıcı akademinde yer almıyor ya da kaldırılmış olabilir.'
            }
          />
        </Card>
      </section>
    )
  }

  const { profile, details, menteeCount } = result
  const name = `${profile.first_name} ${profile.last_name}`
  const roleLine = [ROLE_LABELS[profile.role], academy?.name].filter(Boolean).join(' · ')
  const mentorLine =
    profile.role === ROLES.MENTOR
      ? [details?.title, details?.company].filter(Boolean).join(' · ')
      : ''

  return (
    <section className="space-y-6">
      {header}

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar src={profile.avatar_url} name={name} size="lg" />
        <div className="min-w-0 space-y-1.5">
          <h2 className="text-h2">{name}</h2>
          {mentorLine && <p className="text-ink">{mentorLine}</p>}
          <p className="text-small text-muted">{roleLine}</p>
          {isOwn && <p className="text-small text-muted">{profile.email}</p>}
          <SocialLinks profile={profile} />
        </div>
      </Card>

      {(profile.role === ROLES.MENTOR || profile.role === ROLES.MENTEE) && (
        <Card className="space-y-2">
          <h2 className="text-h3">Hakkında</h2>
          <p className={details?.bio ? 'whitespace-pre-line' : 'text-muted'}>
            {details?.bio || EMPTY_TEXT}
          </p>
        </Card>
      )}

      {profile.role === ROLES.MENTOR && <MentorInfo details={details} menteeCount={menteeCount} />}
      {profile.role === ROLES.MENTEE && <MenteeInfo details={details} />}
    </section>
  )
}
