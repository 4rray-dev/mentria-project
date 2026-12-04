import { Plus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, ConfirmDialog, EmptyState, Icon3D, Select, Skeleton } from '../components/ui'
import GoalCard from '../features/goals/GoalCard.jsx'
import GoalFormModal from '../features/goals/GoalFormModal.jsx'
import { MILESTONE_STATUS, OPEN_STATUSES } from '../features/goals/goalProgress.js'
import { useAuth } from '../hooks/useAuth.js'
import { toast } from '../hooks/useToast.js'
import { createGoal, getGoals, updateGoal } from '../services/goals.js'
import { getRequests } from '../services/mentorshipRequests.js'
import {
  createMilestone,
  deleteMilestone,
  getMilestoneById,
  getMilestones,
  updateMilestone,
} from '../services/milestones.js'
import { getProfiles } from '../services/profiles.js'
import { toDateKey } from '../utils/date.js'
import { ROLES } from '../utils/roles.js'

const STALE_MESSAGE = 'Bu adımın durumu değişmiş; liste güncellendi.'

const fullName = (profile) => `${profile.first_name} ${profile.last_name}`
const newestFirst = (a, b) => b.created_at.localeCompare(a.created_at)
const byDueDate = (a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? '')

/* ---------- Veri ---------- */

// Kullanıcının aktif eşleşmeleri (eşleşme = 'accepted' talep) ve karşı taraf bilgisi
async function loadMatches(academyId, user, isMentor) {
  const own = isMentor ? { mentor_id: user.id } : { mentee_id: user.id }
  const [requests, profiles] = await Promise.all([
    getRequests(academyId, { ...own, status: 'accepted' }),
    getProfiles(academyId),
  ])
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]))

  return requests
    .map((request) => {
      const partner = profileById.get(isMentor ? request.mentee_id : request.mentor_id)
      return {
        mentorId: request.mentor_id,
        menteeId: request.mentee_id,
        partner: {
          id: partner?.id ?? request.id,
          name: partner ? fullName(partner) : 'Bilinmeyen kullanıcı',
        },
      }
    })
    .sort((a, b) => a.partner.name.localeCompare(b.partner.name, 'tr'))
}

async function loadGoals(academyId, mentorId, menteeId) {
  const [goals, milestones] = await Promise.all([
    getGoals(academyId, { mentor_id: mentorId, mentee_id: menteeId }),
    getMilestones(academyId),
  ])
  const goalIds = new Set(goals.map((goal) => goal.id))
  return {
    goals: goals.sort(newestFirst),
    milestones: milestones.filter((milestone) => goalIds.has(milestone.goal_id)).sort(byDueDate),
  }
}

/* ---------- Adım işlemleri ---------- */

// Adımın güncel durumu izin verilen durumlardan biriyse günceller; değilse uyarı döner.
// Böylece eski ekrandan yapılan işlem (ör. iki kez onay) veriyi bozmaz.
async function changeMilestone(academyId, milestoneId, allowedFrom, changes) {
  const latest = await getMilestoneById(academyId, milestoneId)
  if (!latest || !allowedFrom.includes(latest.status)) return { warning: STALE_MESSAGE }
  await updateMilestone(academyId, milestoneId, changes)
  return {}
}

// Mentee "Tamamladım" der: adım doğrudan tamamlanmaz, mentor onayına gider
function submitForApproval(academyId, milestone) {
  return changeMilestone(academyId, milestone.id, OPEN_STATUSES, {
    status: MILESTONE_STATUS.PENDING_APPROVAL,
  })
}

// Yalnızca mentor, onay bekleyen adımı tamamlar
function approveMilestone(academyId, milestone, isMentor) {
  if (!isMentor) return Promise.resolve({ warning: 'Adımları yalnızca mentor onaylayabilir.' })
  return changeMilestone(academyId, milestone.id, [MILESTONE_STATUS.PENDING_APPROVAL], {
    status: MILESTONE_STATUS.DONE,
  })
}

// Yapılacak ↔ Devam ediyor (iki taraf da değiştirebilir)
function setOpenStatus(academyId, milestone, status) {
  if (!OPEN_STATUSES.includes(status)) return Promise.resolve({ warning: STALE_MESSAGE })
  return changeMilestone(academyId, milestone.id, OPEN_STATUSES, { status })
}

/* ---------- Parçalar ---------- */

function GoalsSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      {[0, 1].map((key) => (
        <Card key={key} className="space-y-4">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </Card>
      ))}
    </div>
  )
}

/* ---------- Sayfa ---------- */

export default function Goals() {
  const { academyId, currentUser } = useAuth()
  const isMentor = currentUser.role === ROLES.MENTOR
  const [matches, setMatches] = useState(null)
  const [selectedPartnerId, setSelectedPartnerId] = useState(null)
  const [board, setBoard] = useState({ key: null, goals: [], milestones: [] })
  const [busyId, setBusyId] = useState(null)
  const [goalForm, setGoalForm] = useState(null) // { goal? } → modal açık
  const [deleting, setDeleting] = useState(null) // silinecek adım
  const [deletingBusy, setDeletingBusy] = useState(false)

  useEffect(() => {
    let ignore = false
    loadMatches(academyId, currentUser, isMentor)
      .then((result) => {
        if (!ignore) setMatches(result)
      })
      .catch(() => {
        if (!ignore) toast.error('Eşleşmeler yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId, currentUser, isMentor])

  const match =
    matches?.find((item) => item.partner.id === selectedPartnerId) ?? matches?.[0] ?? null
  const mentorId = match?.mentorId
  const menteeId = match?.menteeId
  const matchKey = match ? `${mentorId}:${menteeId}` : null

  const reloadBoard = useCallback(
    () =>
      loadGoals(academyId, mentorId, menteeId).then((result) =>
        setBoard({ key: `${mentorId}:${menteeId}`, ...result }),
      ),
    [academyId, mentorId, menteeId],
  )

  useEffect(() => {
    if (!mentorId) return undefined
    let ignore = false
    loadGoals(academyId, mentorId, menteeId)
      .then((result) => {
        if (!ignore) setBoard({ key: `${mentorId}:${menteeId}`, ...result })
      })
      .catch(() => {
        if (!ignore) toast.error('Hedefler yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId, mentorId, menteeId])

  // İşlemi çalıştırır, listeyi kayıtlı veriden yeniler, sonra sonuca göre toast gösterir
  const runAction = async (id, action, successMessage) => {
    setBusyId(id)
    try {
      const { warning } = await action()
      await reloadBoard()
      if (warning) toast.warning(warning)
      else toast.success(successMessage)
      return !warning
    } catch {
      toast.error('İşlem tamamlanamadı. Lütfen tekrar dene.')
      return false
    } finally {
      setBusyId(null)
    }
  }

  const saveGoal = (values) => {
    const goal = goalForm?.goal
    return runAction(
      goal?.id ?? 'new-goal',
      async () => {
        if (goal) await updateGoal(academyId, goal.id, values)
        else await createGoal(academyId, { mentor_id: mentorId, mentee_id: menteeId, ...values })
        setGoalForm(null)
        return {}
      },
      goal ? 'Hedef güncellendi.' : 'Hedef oluşturuldu.',
    )
  }

  const addMilestone = (goal, step) =>
    runAction(
      goal.id,
      async () => {
        await createMilestone(academyId, {
          goal_id: goal.id,
          ...step,
          status: MILESTONE_STATUS.TODO,
        })
        return {}
      },
      'Adım eklendi.',
    )

  const milestoneActions = {
    onStatusChange: (milestone, status) =>
      runAction(
        milestone.id,
        () => setOpenStatus(academyId, milestone, status),
        'Adımın durumu güncellendi.',
      ),
    onSubmit: (milestone) =>
      runAction(
        milestone.id,
        () => submitForApproval(academyId, milestone),
        'Adım mentor onayına gönderildi.',
      ),
    onApprove: (milestone) =>
      runAction(
        milestone.id,
        () => approveMilestone(academyId, milestone, isMentor),
        'Adım onaylandı.',
      ),
    onDelete: setDeleting,
  }

  const confirmDelete = async () => {
    setDeletingBusy(true)
    await runAction(
      deleting.id,
      async () => {
        await deleteMilestone(academyId, deleting.id)
        return {}
      },
      'Adım silindi.',
    )
    setDeletingBusy(false)
    setDeleting(null)
  }

  const header = (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1">
        <h1 className="text-h1">Hedefler</h1>
        {match && <p className="text-muted">{match.partner.name} ile eşleşme</p>}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {matches?.length > 1 && (
          <Select
            label={isMentor ? 'Mentee' : 'Mentor'}
            size="sm"
            value={match.partner.id}
            options={matches.map((item) => ({ value: item.partner.id, label: item.partner.name }))}
            onChange={(event) => setSelectedPartnerId(event.target.value)}
          />
        )}
        {isMentor && match && (
          <Button size="sm" onClick={() => setGoalForm({})}>
            <Plus size={16} aria-hidden="true" />
            Yeni hedef
          </Button>
        )}
      </div>
    </header>
  )

  if (!matches || (match && board.key !== matchKey)) {
    return (
      <section className="space-y-6">
        {header}
        <GoalsSkeleton />
      </section>
    )
  }

  if (!match) {
    return (
      <section className="space-y-6">
        {header}
        <Card>
          <EmptyState
            icon={<Icon3D name="handshake" size={64} alt="" />}
            title="Henüz bir eşleşmen yok"
            description={
              isMentor
                ? 'Bir mentee talebini kabul ettiğinde ortak hedeflerinizi burada yönetebilirsin.'
                : 'Bir mentorla eşleştiğinde hedeflerin ve adımların burada görünecek.'
            }
            action={
              !isMentor && (
                <Link to="/mentee/mentors" className="link font-bold">
                  Mentor bul
                </Link>
              )
            }
          />
        </Card>
      </section>
    )
  }

  const todayKey = toDateKey(new Date())

  return (
    <section className="space-y-6">
      {header}

      {board.goals.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Icon3D name="bullseye" size={64} alt="" />}
            title="Henüz hedef yok"
            description={
              isMentor
                ? `${match.partner.name} için ilk hedefi oluştur ve adımlara böl.`
                : 'Mentorun hedef eklediğinde burada görünecek.'
            }
            action={isMentor && <Button onClick={() => setGoalForm({})}>İlk hedefi oluştur</Button>}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {board.goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              milestones={board.milestones.filter((milestone) => milestone.goal_id === goal.id)}
              isMentor={isMentor}
              todayKey={todayKey}
              busyId={busyId}
              onEdit={(item) => setGoalForm({ goal: item })}
              onAddMilestone={addMilestone}
              {...milestoneActions}
            />
          ))}
        </div>
      )}

      {goalForm && (
        <GoalFormModal
          goal={goalForm.goal}
          menteeName={isMentor ? match.partner.name : fullName(currentUser)}
          onClose={() => setGoalForm(null)}
          onSave={saveGoal}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Adımı sil?"
        description={deleting ? `“${deleting.title}” adımı kalıcı olarak silinecek.` : undefined}
        confirmLabel="Sil"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        loading={deletingBusy}
      />
    </section>
  )
}
