import { getMentorDetails } from '../../services/mentorDetails.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getMentors } from '../../services/profiles.js'

const collator = new Intl.Collator('tr')

// Mentor profili + mentor detayı + kabul edilmiş talepler → kartta gösterilen bilgi.
// Mevcut mentee sayısı, mentorun kabul ettiği taleplerden hesaplanır.
export async function loadMentors(academyId) {
  const [profiles, details, acceptedRequests] = await Promise.all([
    getMentors(academyId),
    getMentorDetails(academyId),
    getRequests(academyId, { status: 'accepted' }),
  ])

  return profiles
    .map((profile) => {
      const detail = details.find((item) => item.profile_id === profile.id)
      const capacity = detail?.max_mentees ?? 0
      const menteeCount = acceptedRequests.filter((req) => req.mentor_id === profile.id).length

      return {
        id: profile.id,
        name: `${profile.first_name} ${profile.last_name}`,
        avatarUrl: profile.avatar_url,
        title: detail?.title ?? '',
        expertise: detail?.expertise ?? [],
        capacity,
        menteeCount,
        freeSlots: Math.max(capacity - menteeCount, 0),
      }
    })
    .sort((a, b) => collator.compare(a.name, b.name))
}
