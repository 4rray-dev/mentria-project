// Eşleşme kuralları: Eşleşmeler sayfası (Matches) ve manuel eşleşme penceresi (MatchModal) birlikte kullanır.
// Eşleşme = durumu 'accepted' olan mentorluk talebi (FE-14, FE-15, FE-17 ile aynı tanım).
// Bir mentee birden fazla mentorla eşleşebilir (her mentor farklı bir alanda yardım eder);
// aynı mentor-mentee ikilisinin ise aynı anda tek aktif eşleşmesi olur.
// Sonlandırılan eşleşmenin durumu 'ended' olur; eşleşmeyi 'accepted' ile sayan her ekrandan kendiliğinden kalkar.

import { getGoals } from '../../services/goals.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import {
  createRequest,
  getRequestById,
  getRequests,
  updateRequest,
} from '../../services/mentorshipRequests.js'
import { getMilestones } from '../../services/milestones.js'
import { notify } from '../../services/notifications.js'
import { getProfileById, getProfiles } from '../../services/profiles.js'
import { getSessions, updateSession } from '../../services/sessions.js'
import { ROLES } from '../../utils/roles.js'
import { fullName } from '../../utils/names.js'

export const MATCH_STATUS = { ACTIVE: 'accepted', ENDED: 'ended' }

const isActiveProfile = (profile) => profile.status !== 'inactive'
const pairKey = (menteeId, mentorId) => `${menteeId}:${mentorId}`

/* ---------- Okuma ---------- */

export async function loadMatchData(academyId) {
  const [profiles, mentorDetails, requests, sessions, goals, milestones] = await Promise.all([
    getProfiles(academyId),
    getMentorDetails(academyId),
    getRequests(academyId),
    getSessions(academyId),
    getGoals(academyId),
    getMilestones(academyId),
  ])
  return { profiles, mentorDetails, requests, sessions, goals, milestones }
}

// Hedef başına tamamlanan adım oranının ortalaması (%). Durumu olan adım yoksa null.
function averageProgress(goals, milestones) {
  const ratios = goals
    .map((goal) => {
      const steps = milestones.filter(
        (milestone) => milestone.goal_id === goal.id && typeof milestone.status === 'string',
      )
      if (steps.length === 0) return null
      return steps.filter((step) => step.status === 'done').length / steps.length
    })
    .filter((ratio) => ratio !== null)
  if (ratios.length === 0) return null
  return Math.round((ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length) * 100)
}

/**
 * Ham veriden sayfada gösterilenleri hesaplar.
 * Eşleşmemiş mentee = hiç 'accepted' talebi olmayan mentee (FE-15 dashboard'daki sayıyla aynı tanım).
 */
export function buildMatchState(
  { profiles, mentorDetails, requests, sessions, goals, milestones },
  now,
) {
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]))
  const mentors = profiles.filter((profile) => profile.role === ROLES.MENTOR)
  const mentees = profiles.filter((profile) => profile.role === ROLES.MENTEE)
  const accepted = requests.filter((request) => request.status === MATCH_STATUS.ACTIVE)
  const matchedMenteeIds = new Set(accepted.map((request) => request.mentee_id))

  const matches = accepted
    .map((request) => {
      const mentor = profileById.get(request.mentor_id)
      const mentee = profileById.get(request.mentee_id)
      if (!mentor || !mentee) return null

      const isPair = (item) => item.mentor_id === mentor.id && item.mentee_id === mentee.id
      const pairSessions = sessions.filter(isPair)
      return {
        id: request.id,
        mentor,
        mentee,
        mentorName: fullName(mentor),
        menteeName: fullName(mentee),
        // Talepte kabul tarihi tutulmamışsa (eski kayıtlar) talep tarihi kullanılır
        startedAt: request.accepted_at ?? request.created_at,
        sessionCount: pairSessions.filter((session) => session.status === 'completed').length,
        upcomingCount: pairSessions.filter(
          (session) => session.status === 'scheduled' && new Date(session.scheduled_at) > now,
        ).length,
        progress: averageProgress(goals.filter(isPair), milestones),
      }
    })
    .filter(Boolean)

  // Manuel eşleşmede seçilebilen mentee'ler: tüm aktif mentee'ler ve şu anki mentorları
  const activeMentees = mentees.filter(isActiveProfile).map((mentee) => ({
    id: mentee.id,
    name: fullName(mentee),
    mentorIds: accepted
      .filter((request) => request.mentee_id === mentee.id)
      .map((request) => request.mentor_id),
  }))

  const unmatchedMentees = mentees
    .filter((mentee) => !matchedMenteeIds.has(mentee.id))
    .map((mentee) => ({
      id: mentee.id,
      profile: mentee,
      name: fullName(mentee),
      email: mentee.email,
      createdAt: mentee.created_at,
      isActive: isActiveProfile(mentee),
      pendingCount: requests.filter(
        (request) => request.mentee_id === mentee.id && request.status === 'pending',
      ).length,
    }))

  const mentorLoad = mentors.map((mentor) => {
    const detail = mentorDetails.find((item) => item.profile_id === mentor.id)
    const capacity = detail?.max_mentees ?? 0
    const menteeCount = accepted.filter((request) => request.mentor_id === mentor.id).length
    return {
      id: mentor.id,
      profile: mentor,
      name: fullName(mentor),
      title: detail?.title ?? '',
      capacity,
      menteeCount,
      freeSlots: Math.max(capacity - menteeCount, 0),
      isActive: isActiveProfile(mentor),
    }
  })

  const pendingPairs = new Set(
    requests
      .filter((request) => request.status === 'pending')
      .map((request) => pairKey(request.mentee_id, request.mentor_id)),
  )

  return { matches, activeMentees, unmatchedMentees, mentorLoad, pendingPairs }
}

export const hasPendingRequest = (pendingPairs, menteeId, mentorId) =>
  pendingPairs.has(pairKey(menteeId, mentorId))

/* ---------- Yazma ---------- */

/**
 * Yönetici eşleşmesi. Kontenjan ve ikilinin durumu kaydetmeden hemen önce yeniden kontrol edilir;
 * böylece iki sekmeden aynı anda işlem yapılsa da kontenjan aşılamaz.
 * Mentee bu mentora zaten talep göndermişse yeni kayıt açılmaz, o talep kabul edilir.
 * Dönen: { match } ya da { warning }
 */
export async function createMatch(academyId, { menteeId, mentorId }) {
  const [mentee, mentor, details, mentorMatches, pairRequests] = await Promise.all([
    getProfileById(academyId, menteeId),
    getProfileById(academyId, mentorId),
    getMentorDetails(academyId, { profile_id: mentorId }),
    getRequests(academyId, { mentor_id: mentorId, status: MATCH_STATUS.ACTIVE }),
    getRequests(academyId, { mentee_id: menteeId, mentor_id: mentorId }),
  ])

  if (!mentee || !mentor) return { warning: 'Kullanıcı bulunamadı; liste güncellendi.' }
  if (!isActiveProfile(mentee) || !isActiveProfile(mentor)) {
    return { warning: 'Pasif kullanıcılar eşleştirilemez.' }
  }
  if (pairRequests.some((request) => request.status === MATCH_STATUS.ACTIVE)) {
    return { warning: 'Bu ikili zaten eşleşmiş; liste güncellendi.' }
  }
  const capacity = details[0]?.max_mentees ?? 0
  if (mentorMatches.length >= capacity) {
    return { warning: `${fullName(mentor)} için kontenjan dolu. Başka bir mentor seç.` }
  }

  const acceptedAt = new Date().toISOString()
  const pending = pairRequests.find((request) => request.status === 'pending')
  const match = pending
    ? await updateRequest(academyId, pending.id, {
        status: MATCH_STATUS.ACTIVE,
        accepted_at: acceptedAt,
      })
    : await createRequest(academyId, {
        mentee_id: menteeId,
        mentor_id: mentorId,
        message: 'Akademi yöneticisi tarafından eşleştirildi.',
        status: MATCH_STATUS.ACTIVE,
        accepted_at: acceptedAt,
      })

  await Promise.all([
    notify(academyId, {
      user_id: menteeId,
      type: 'match_created',
      message: `Akademi yöneticisi seni ${fullName(mentor)} ile eşleştirdi.`,
    }),
    notify(academyId, {
      user_id: mentorId,
      type: 'match_created',
      message: `Akademi yöneticisi seni ${fullName(mentee)} ile eşleştirdi.`,
    }),
  ])

  return { match }
}

/**
 * Eşleşmeyi gerekçesiyle sonlandırır. İkilinin ileri tarihli planlanmış görüşmeleri iptal edilir,
 * iki tarafa da bildirim gider.
 * Dönen: { cancelledSessions } ya da { warning }
 */
export async function endMatch(academyId, { matchId, reason }) {
  const request = await getRequestById(academyId, matchId)
  if (request?.status !== MATCH_STATUS.ACTIVE) {
    return { warning: 'Bu eşleşme zaten sonlanmış; liste güncellendi.' }
  }

  const now = new Date()
  await updateRequest(academyId, matchId, {
    status: MATCH_STATUS.ENDED,
    ended_at: now.toISOString(),
    end_reason: reason,
  })

  const scheduled = await getSessions(academyId, {
    mentor_id: request.mentor_id,
    mentee_id: request.mentee_id,
    status: 'scheduled',
  })
  const upcoming = scheduled.filter((session) => new Date(session.scheduled_at) > now)
  await Promise.all(
    upcoming.map((session) => updateSession(academyId, session.id, { status: 'cancelled' })),
  )

  const [mentee, mentor] = await Promise.all([
    getProfileById(academyId, request.mentee_id),
    getProfileById(academyId, request.mentor_id),
  ])
  await Promise.all([
    notify(academyId, {
      user_id: request.mentee_id,
      type: 'match_ended',
      message: `${mentor ? fullName(mentor) : 'Mentorun'} ile mentorluk eşleşmen sonlandırıldı.`,
    }),
    notify(academyId, {
      user_id: request.mentor_id,
      type: 'match_ended',
      message: `${mentee ? fullName(mentee) : 'Mentee'} ile mentorluk eşleşmen sonlandırıldı.`,
    }),
  ])

  return { cancelledSessions: upcoming.length }
}
