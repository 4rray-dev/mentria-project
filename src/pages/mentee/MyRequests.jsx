import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, ConfirmDialog, Tabs } from '../../components/ui'
import RequestItem from '../../features/requests/RequestItem.jsx'
import RequestList, { RequestListSkeleton } from '../../features/requests/RequestList.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import { deleteRequest, getRequestById, getRequests } from '../../services/mentorshipRequests.js'
import { notify } from '../../services/notifications.js'
import { getMentors } from '../../services/profiles.js'

const fullName = (profile) => `${profile.first_name} ${profile.last_name}`
const newestFirst = (a, b) => b.created_at.localeCompare(a.created_at)

/* ---------- Veri ve işlemler ---------- */

async function loadMyRequests(academyId, menteeId) {
  const [requests, mentors, details] = await Promise.all([
    getRequests(academyId, { mentee_id: menteeId }),
    getMentors(academyId),
    getMentorDetails(academyId),
  ])
  return { requests: requests.sort(newestFirst), mentors, details }
}

// Geri çekme talebi siler. Mentor bu arada yanıtladıysa talep artık beklemede değildir.
async function withdrawRequest(academyId, mentee, requestId) {
  const request = await getRequestById(academyId, requestId)
  if (request?.status !== 'pending') {
    return { warning: 'Bu talep artık beklemede değil; mentor yanıtlamış olabilir.' }
  }

  await deleteRequest(academyId, requestId)
  await notify(academyId, {
    user_id: request.mentor_id,
    type: 'request_withdrawn',
    message: `${fullName(mentee)} mentorluk talebini geri çekti.`,
  })
  return {}
}

/* ---------- Sayfa ---------- */

export default function MyRequests() {
  const { academyId, currentUser } = useAuth()
  const [data, setData] = useState(null)
  const [withdrawing, setWithdrawing] = useState(null) // geri çekilecek talep
  const [submitting, setSubmitting] = useState(false)

  const reload = useCallback(
    () => loadMyRequests(academyId, currentUser.id).then(setData),
    [academyId, currentUser.id],
  )

  useEffect(() => {
    let ignore = false
    loadMyRequests(academyId, currentUser.id)
      .then((result) => {
        if (!ignore) setData(result)
      })
      .catch(() => {
        if (!ignore) toast.error('Talepler yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId, currentUser.id])

  const title = <h1 className="text-h1">Taleplerim</h1>

  if (!data) {
    return (
      <section className="space-y-6">
        {title}
        <RequestListSkeleton />
      </section>
    )
  }

  const { requests, mentors, details } = data
  const mentorById = new Map(mentors.map((mentor) => [mentor.id, mentor]))
  const titleByMentorId = new Map(details.map((detail) => [detail.profile_id, detail.title]))
  const pending = requests.filter((request) => request.status === 'pending')
  const history = requests.filter((request) => request.status !== 'pending')

  const personOf = (request) => {
    const mentor = mentorById.get(request.mentor_id)
    if (!mentor) return { name: 'Bilinmeyen mentor', avatarUrl: null }
    return {
      name: fullName(mentor),
      avatarUrl: mentor.avatar_url,
      subtitle: titleByMentorId.get(mentor.id),
    }
  }

  const handleWithdraw = async () => {
    setSubmitting(true)
    try {
      const { warning } = await withdrawRequest(academyId, currentUser, withdrawing.id)
      await reload()
      setWithdrawing(null)
      if (warning) toast.warning(warning)
      else toast.success('Talebin geri çekildi.')
    } catch {
      toast.error('Talep geri çekilemedi. Lütfen tekrar dene.')
    } finally {
      setSubmitting(false)
    }
  }

  const findMentorLink = (
    <Link
      to="/mentee/mentors"
      className="inline-flex h-11 items-center rounded-full bg-brand px-6 font-bold text-on-brand transition hover:opacity-90 focus-ring"
    >
      Mentor bul
    </Link>
  )

  return (
    <section className="space-y-6">
      {title}

      <Tabs
        label="Talepler"
        items={[
          {
            value: 'pending',
            label: 'Bekleyen',
            count: pending.length,
            content: (
              <RequestList
                requests={pending}
                emptyTitle="Bekleyen talebin yok"
                emptyDescription="Mentor listesinden sana uygun bir mentora talep gönderebilirsin."
                emptyAction={findMentorLink}
                renderItem={(request) => (
                  <RequestItem
                    person={personOf(request)}
                    request={request}
                    actions={
                      <Button variant="ghost" size="sm" onClick={() => setWithdrawing(request)}>
                        Geri çek
                      </Button>
                    }
                  />
                )}
              />
            ),
          },
          {
            value: 'history',
            label: 'Geçmiş',
            content: (
              <RequestList
                requests={history}
                emptyTitle="Geçmiş talebin yok"
                emptyDescription="Onaylanan ve reddedilen talepler burada listelenir."
                renderItem={(request) => (
                  <RequestItem person={personOf(request)} request={request} />
                )}
              />
            ),
          },
        ]}
      />

      <ConfirmDialog
        open={Boolean(withdrawing)}
        title="Talebi geri çek?"
        description={
          withdrawing ? `${personOf(withdrawing).name} bu talebi artık görmeyecek.` : undefined
        }
        confirmLabel="Geri çek"
        onConfirm={handleWithdraw}
        onCancel={() => setWithdrawing(null)}
        loading={submitting}
      />
    </section>
  )
}
