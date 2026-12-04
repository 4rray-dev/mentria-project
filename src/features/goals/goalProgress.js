// Hedef ve adım kuralları (Hedefler sayfası ve dashboard'lar birlikte kullanır).

export const MILESTONE_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  PENDING_APPROVAL: 'pending_approval',
  DONE: 'done',
}

// Mentee'nin ve mentorun elle seçebildiği durumlar. 'Tamamlandı' yalnızca mentor onayıyla gelir.
export const OPEN_STATUSES = [MILESTONE_STATUS.TODO, MILESTONE_STATUS.IN_PROGRESS]

export const isOpen = (milestone) => OPEN_STATUSES.includes(milestone.status)

/** Hedefin ilerleme yüzdesi: tamamlanan (onaylı) adım / toplam adım. Adım yoksa 0. */
export function goalProgress(milestones) {
  if (milestones.length === 0) return 0
  const done = milestones.filter((milestone) => milestone.status === MILESTONE_STATUS.DONE).length
  return Math.round((done / milestones.length) * 100)
}

/**
 * Son tarihi geçmiş ve hâlâ açık (Yapılacak / Devam ediyor) adım gecikmiştir.
 * Onaya gönderilmiş adım mentee tarafında tamamlandığı için gecikmiş sayılmaz.
 * todayKey: 'YYYY-AA-GG'
 */
export function isOverdue(milestone, todayKey) {
  return isOpen(milestone) && Boolean(milestone.due_date) && milestone.due_date < todayKey
}

/**
 * Eşleşmenin ilerlemesi: adımı olan hedeflerin tamamlanma oranlarının ortalaması (%).
 * Hiç adım yoksa null. Eşleşmeler sayfasıyla (features/admin/matching.js) aynı hesap.
 */
export function matchProgress(goals, milestones) {
  const ratios = goals
    .map((goal) => milestones.filter((milestone) => milestone.goal_id === goal.id))
    .filter((steps) => steps.length > 0)
    .map(
      (steps) =>
        steps.filter((step) => step.status === MILESTONE_STATUS.DONE).length / steps.length,
    )
  if (ratios.length === 0) return null
  return Math.round((ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length) * 100)
}
