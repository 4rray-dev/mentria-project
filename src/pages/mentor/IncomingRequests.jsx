import { useCallback, useEffect, useState } from 'react'
import { Button, StatusTag, Tabs } from '../../components/ui'
import RejectRequestModal from '../../features/requests/RejectRequestModal.jsx'
import RequestItem from '../../features/requests/RequestItem.jsx'
import RequestList, { RequestListSkeleton } from '../../features/requests/RequestList.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import { getRequestById, getRequests, updateRequest } from '../../services/mentorshipRequests.js'
import { notify } from '../../services/notifications.js'
import { getProfiles } from '../../services/profiles.js'
import { fullName } from '../../utils/names.js'

const CAPACITY_FULL_MESSAGE =
  'Kontenjanın dolu. Yeni talepleri kabul edebilmek için kontenjanında yer açılmalı.'
const NOT_PENDING_MESSAGE = 'Bu talep artık beklemede değil; liste güncellendi.'

const newestFirst = (a, b) => b.created_at.localeCompare(a.created_at)

/* ---------- Veri ve işlemler ---------- */

async function loadIncomingRequests(academyId, mentorId) {
  const [requests, mentees, details] = await Promise.all([
    getRequests(academyId, { mentor_id: mentorId }),
    getProfiles(academyId, { role: 'mentee' }),
    getMentorDetails(academyId, { profile_id: mentorId }),
  ])
  return {
    requests: requests.sort(newestFirst),
    mentees,
    capacity: details[0]?.max_mentees ?? 0,
  }
}

// Kabul = mentor-mentee eşleşmesi. Talep durumu ve kontenjan kaydetmeden hemen önce
// yeniden kontrol edilir; böylece kontenjan hiçbir durumda aşılamaz.
async function acceptRequest(academyId, mentor, requestId, capacity) {
  const [request, accepted] = await Promise.all([
    getRequestById(academyId, requestId),
    getRequests(academyId, { mentor_id: mentor.id, status: 'accepted' }),
  ])
  if (request?.status !== 'pending') return { warning: NOT_PENDING_MESSAGE }
  if (accepted.length >= capacity) return { warning: CAPACITY_FULL_MESSAGE }

  // Eşleşmenin başladığı an (Eşleşmeler sayfasındaki "Başlangıç")
  await updateRequest(academyId, requestId, {
    status: 'accepted',
    accepted_at: new Date().toISOString(),
  })
  await notify(academyId, {
    user_id: request.mentee_id,
    type: 'request_accepted',
    message: `${fullName(mentor)} mentorluk talebini kabul etti.`,
  })
  return {}
}

async function rejectRequest(academyId, mentor, requestId, reason) {
  const request = await getRequestById(academyId, requestId)
  if (request?.status !== 'pending') return { warning: NOT_PENDING_MESSAGE }

  await updateRequest(academyId, requestId, {
    status: 'rejected',
    rejection_reason: reason || null,
  })
  await notify(academyId, {
    user_id: request.mentee_id,
    type: 'request_rejected',
    message: `${fullName(mentor)} mentorluk talebini reddetti.`,
  })
  return {}
}

/* ---------- Parçalar ---------- */

function PageHeader({ acceptedCount, capacity }) {
  const showCapacity = capacity !== undefined
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-h1">Gelen Talepler</h1>
      {showCapacity && (
        <div className="flex items-center gap-2">
          <span className="text-small text-muted">
            Kontenjan: {acceptedCount} / {capacity}
          </span>
          {acceptedCount >= capacity && <StatusTag label="Dolu" tone="danger" />}
        </div>
      )}
    </header>
  )
}

/* ---------- Sayfa ---------- */

export default function IncomingRequests() {
  const { academyId, currentUser } = useAuth()
  const [data, setData] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [rejecting, setRejecting] = useState(null) // reddedilecek talep

  const reload = useCallback(
    () => loadIncomingRequests(academyId, currentUser.id).then(setData),
    [academyId, currentUser.id],
  )

  useEffect(() => {
    let ignore = false
    loadIncomingRequests(academyId, currentUser.id)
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

  if (!data) {
    return (
      <section className="space-y-6">
        <PageHeader />
        <RequestListSkeleton />
      </section>
    )
  }

  const { requests, mentees, capacity } = data
  const menteeById = new Map(mentees.map((mentee) => [mentee.id, mentee]))
  const pending = requests.filter((request) => request.status === 'pending')
  const history = requests.filter((request) => request.status !== 'pending')
  const acceptedCount = requests.filter((request) => request.status === 'accepted').length
  const isFull = acceptedCount >= capacity

  const personOf = (request) => {
    const mentee = menteeById.get(request.mentee_id)
    return mentee
      ? { name: fullName(mentee), avatarUrl: mentee.avatar_url }
      : { name: 'Bilinmeyen mentee', avatarUrl: null }
  }

  // Listeyi kayıtlı veriden yeniler, sonra sonuca göre toast gösterir. Hata yoksa true döner.
  const runAction = async (requestId, action, successMessage) => {
    setBusyId(requestId)
    try {
      const { warning } = await action()
      await reload()
      if (warning) toast.warning(warning)
      else toast.success(successMessage)
      return true
    } catch {
      toast.error('İşlem tamamlanamadı. Lütfen tekrar dene.')
      return false
    } finally {
      setBusyId(null)
    }
  }

  const handleAccept = (request) => {
    // Kontenjan doluysa kabul butonu işlem yapmadan uyarır
    if (isFull) {
      toast.warning(CAPACITY_FULL_MESSAGE)
      return
    }
    const { name } = personOf(request)
    runAction(
      request.id,
      () => acceptRequest(academyId, currentUser, request.id, capacity),
      `${name} ile eşleştiniz.`,
    )
  }

  const handleReject = async (reason) => {
    const done = await runAction(
      rejecting.id,
      () => rejectRequest(academyId, currentUser, rejecting.id, reason),
      'Talep reddedildi.',
    )
    if (done) setRejecting(null)
  }

  return (
    <section className="space-y-6">
      <PageHeader acceptedCount={acceptedCount} capacity={capacity} />

      {isFull && pending.length > 0 && (
        <p role="status" className="rounded-card bg-warning/15 px-4 py-3 text-small">
          {CAPACITY_FULL_MESSAGE}
        </p>
      )}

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
                emptyTitle="Bekleyen talep yok"
                emptyDescription="Yeni mentorluk talepleri geldiğinde burada görünecek."
                renderItem={(request) => (
                  <RequestItem
                    person={personOf(request)}
                    request={request}
                    actions={
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busyId === request.id}
                          onClick={() => setRejecting(request)}
                        >
                          Reddet
                        </Button>
                        <Button
                          size="sm"
                          loading={busyId === request.id}
                          onClick={() => handleAccept(request)}
                        >
                          Kabul Et
                        </Button>
                      </>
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
                emptyTitle="Geçmiş talep yok"
                emptyDescription="Kabul ettiğin ve reddettiğin talepler burada listelenir."
                renderItem={(request) => (
                  <RequestItem person={personOf(request)} request={request} />
                )}
              />
            ),
          },
        ]}
      />

      {rejecting && (
        <RejectRequestModal
          open
          menteeName={personOf(rejecting).name}
          onClose={() => setRejecting(null)}
          onConfirm={handleReject}
        />
      )}
    </section>
  )
}
