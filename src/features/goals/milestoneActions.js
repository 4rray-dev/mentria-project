import { getMilestoneById, updateMilestone } from '../../services/milestones.js'
import { MILESTONE_STATUS, OPEN_STATUSES } from './goalProgress.js'

const STALE_MESSAGE = 'Bu adımın durumu değişmiş; liste güncellendi.'

// Adımın güncel durumu izin verilen durumlardan biriyse günceller; değilse uyarı döner.
// Böylece eski ekrandan yapılan işlem (ör. iki kez onay) veriyi bozmaz.
async function changeMilestone(academyId, milestoneId, allowedFrom, changes) {
  const latest = await getMilestoneById(academyId, milestoneId)
  if (!latest || !allowedFrom.includes(latest.status)) return { warning: STALE_MESSAGE }
  await updateMilestone(academyId, milestoneId, changes)
  return {}
}

// Mentee "Tamamladım" der: adım doğrudan tamamlanmaz, mentor onayına gider
export function submitForApproval(academyId, milestone) {
  return changeMilestone(academyId, milestone.id, OPEN_STATUSES, {
    status: MILESTONE_STATUS.PENDING_APPROVAL,
  })
}

// Yalnızca mentor, onay bekleyen adımı tamamlar
export function approveMilestone(academyId, milestone, isMentor) {
  if (!isMentor) return Promise.resolve({ warning: 'Adımları yalnızca mentor onaylayabilir.' })
  return changeMilestone(academyId, milestone.id, [MILESTONE_STATUS.PENDING_APPROVAL], {
    status: MILESTONE_STATUS.DONE,
  })
}

// Yapılacak ↔ Devam ediyor (iki taraf da değiştirebilir)
export function setOpenStatus(academyId, milestone, status) {
  if (!OPEN_STATUSES.includes(status)) return Promise.resolve({ warning: STALE_MESSAGE })
  return changeMilestone(academyId, milestone.id, OPEN_STATUSES, { status })
}
