import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar, Button, Card, EmptyState, Icon3D, Skeleton } from '../../components/ui'
import RequestModal from '../../features/requests/RequestModal.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getProfileById } from '../../services/profiles.js'

// Mentor profili + mentor detayı + talepler → sayfada gösterilen bilgi. Mentor değilse null.
// Mevcut mentee sayısı, mentorun kabul ettiği taleplerden hesaplanır.
async function loadMentor(academyId, mentorId, menteeId) {
  const [profile, details, requests] = await Promise.all([
    getProfileById(academyId, mentorId),
    getMentorDetails(academyId, { profile_id: mentorId }),
    getRequests(academyId, { mentor_id: mentorId }),
  ])
  if (!profile || profile.role !== 'mentor') return null

  const detail = details[0]
  return {
    id: profile.id,
    name: `${profile.first_name} ${profile.last_name}`,
    avatarUrl: profile.avatar_url,
    title: detail?.title ?? '',
    bio: detail?.bio ?? '',
    expertise: detail?.expertise ?? [],
    experienceYears: detail?.experience_years ?? null,
    capacity: detail?.max_mentees ?? 0,
    menteeCount: requests.filter((req) => req.status === 'accepted').length,
    hasPendingRequest: requests.some(
      (req) => req.mentee_id === menteeId && req.status === 'pending',
    ),
    // Mentee bu mentorla zaten eşleşmişse yeni talep gönderemez
    isMyMentor: requests.some((req) => req.mentee_id === menteeId && req.status === 'accepted'),
  }
}

const experienceText = (years) => (years == null ? '' : `${years} yıl deneyim`)

function BackLink() {
  return (
    <Link to="/mentee/mentors" className="link inline-flex items-center gap-2 text-small">
      <ArrowLeft size={16} aria-hidden="true" />
      Mentorlara dön
    </Link>
  )
}

function MentorDetailSkeleton() {
  return (
    <Card className="space-y-4" aria-busy="true">
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-6 w-2/3" />
    </Card>
  )
}

export default function MentorDetail() {
  const { id } = useParams()
  const { academyId, currentUser } = useAuth()
  // Hangi mentor için yüklendiği de tutulur; id değişince eski veri gösterilmez
  const [result, setResult] = useState({ id: null, mentor: null })
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    let ignore = false
    loadMentor(academyId, id, currentUser.id)
      .then((mentor) => {
        if (!ignore) setResult({ id, mentor })
      })
      .catch(() => {
        if (ignore) return
        toast.error('Mentor bilgileri yüklenemedi. Lütfen sayfayı yenile.')
        setResult({ id, mentor: null })
      })
    return () => {
      ignore = true
    }
  }, [academyId, id, currentUser.id])

  const loading = result.id !== id
  const mentor = result.mentor

  const handleSent = () => {
    setModalOpen(false)
    setResult((prev) => ({ ...prev, mentor: { ...prev.mentor, hasPendingRequest: true } }))
  }

  if (loading) {
    return (
      <section className="space-y-6">
        <BackLink />
        <MentorDetailSkeleton />
      </section>
    )
  }

  if (!mentor) {
    return (
      <section className="space-y-6">
        <BackLink />
        <Card>
          <EmptyState
            icon={<Icon3D name="magnifying-glass" size={64} alt="" />}
            title="Mentor bulunamadı"
            description="Aradığın mentor akademinde yer almıyor ya da kaldırılmış olabilir."
          />
        </Card>
      </section>
    )
  }

  const subtitle = [mentor.title, experienceText(mentor.experienceYears)]
    .filter(Boolean)
    .join(' · ')

  return (
    <section className="space-y-6">
      <BackLink />

      <Card className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <Avatar src={mentor.avatarUrl} name={mentor.name} size="lg" />
          <div className="min-w-0 space-y-3">
            <div className="space-y-1">
              <h1 className="text-h2">{mentor.name}</h1>
              {subtitle && <p className="text-muted">{subtitle}</p>}
            </div>
            {mentor.expertise.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Uzmanlık alanları">
                {mentor.expertise.map((area) => (
                  <li key={area} className="rounded-full bg-line px-2.5 py-0.5 text-small text-ink">
                    {area}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 md:items-end">
          <p className="text-small text-muted">
            Mentee: {mentor.menteeCount} / {mentor.capacity}
          </p>
          {mentor.isMyMentor ? (
            <div className="flex flex-wrap gap-2 md:justify-end">
              <Button variant="secondary" disabled>
                Mentorun
              </Button>
              <Link
                to={`/mentee/book?mentor=${mentor.id}`}
                className="inline-flex h-11 items-center rounded-full bg-brand px-6 font-bold text-on-brand transition hover:brightness-95 focus-ring"
              >
                Randevu al
              </Link>
            </div>
          ) : mentor.hasPendingRequest ? (
            <Button variant="secondary" disabled>
              Talep gönderildi
            </Button>
          ) : (
            <Button onClick={() => setModalOpen(true)}>Mentorluk Talep Et</Button>
          )}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2">
          <h2 className="text-h3">Hakkında</h2>
          <p className="text-muted">{mentor.bio || 'Henüz bir tanıtım yazısı eklenmemiş.'}</p>
        </Card>
        <Card className="space-y-2">
          <h2 className="text-h3">Deneyim</h2>
          <p className="text-muted">
            {experienceText(mentor.experienceYears) || 'Deneyim bilgisi eklenmemiş.'}
          </p>
        </Card>
      </div>

      <RequestModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        mentor={mentor}
        onSent={handleSent}
      />
    </section>
  )
}
