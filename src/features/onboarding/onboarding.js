// Mentee ilk giriş (onboarding) kuralları: Onboarding sayfası ve mentee ana sayfası birlikte kullanır.
import {
  createMenteeDetails,
  getMenteeDetails,
  updateMenteeDetails,
} from '../../services/menteeDetails.js'
import { MAX_TAGS } from '../profile/profileFields.js'

export const ONBOARDING_PATH = '/mentee/onboarding'
export const MAX_INTERESTS = MAX_TAGS
export const SUGGESTION_LIMIT = 3

export const STEPS = [
  { title: 'Hoş geldin', summary: "MENTRIA'yı tanı" },
  { title: 'İlgi alanları', summary: 'İlgi alanların ve seviyen' },
  { title: 'Hedefin', summary: 'Kariyer hedefin' },
]

// Wireframe'deki temel ilgi alanları (docs/wireframes/05-mentee-onboarding.svg)
const BASE_INTERESTS = [
  'Frontend',
  'Backend',
  'Mobil',
  'Veri Bilimi',
  'UI/UX',
  'DevOps',
  'Yapay Zekâ',
  'Siber Güvenlik',
  'Oyun',
  'Kariyer',
]

const normalize = (text) => text.trim().toLocaleLowerCase('tr')

/**
 * İlk giriş = mentee'nin henüz mentee_details kaydı yok (kayıt olurken oluşturulmuyor).
 * Akış tamamlanınca ya da "Daha sonra" ile atlanınca kayıt oluşur, akış bir daha açılmaz.
 */
export const needsOnboarding = (menteeDetails) => !menteeDetails

/**
 * Seçilebilecek ilgi alanları: temel liste + akademideki mentorların uzmanlık alanları.
 * Böylece her mentorun alanı seçilebilir ve öneride eşleşebilir.
 */
export function interestOptions(mentors) {
  const options = [...BASE_INTERESTS]
  for (const area of mentors.flatMap((mentor) => mentor.expertise)) {
    if (!options.some((option) => normalize(option) === normalize(area))) options.push(area)
  }
  return options
}

/**
 * İlgi alanlarıyla eşleşen mentorlar: önce boş kontenjanı olanlar, sonra en çok alanı eşleşenler.
 * mentors: features/mentors/loadMentors.js çıktısı (isme göre sıralı)
 */
export function suggestMentors(mentors, interests) {
  const wanted = new Set(interests.map(normalize))
  return mentors
    .map((mentor) => ({
      mentor,
      matches: mentor.expertise.filter((area) => wanted.has(normalize(area))).length,
    }))
    .filter(({ matches }) => matches > 0)
    .sort(
      (a, b) =>
        Number(b.mentor.freeSlots > 0) - Number(a.mentor.freeSlots > 0) || b.matches - a.matches,
    )
    .slice(0, SUGGESTION_LIMIT)
    .map(({ mentor }) => mentor)
}

/** 2. adım: en az bir ilgi alanı ve seviye zorunlu */
export function validateInterests({ interests, level }) {
  return {
    interests: interests.length > 0 ? undefined : 'En az bir ilgi alanı seç.',
    level: level ? undefined : 'Seviyeni seç.',
  }
}

/**
 * Seçimleri mentee profiline (mentee_details) yazar. "Daha sonra" denince o ana kadarki seçimler kaydedilir.
 * Kayıt başka sekmede oluşmuşsa yenisi açılmaz, mevcut kayıt güncellenir.
 */
export async function saveOnboarding(academyId, profileId, { interests, level, careerGoal }) {
  const changes = {
    interests,
    level: level || null,
    career_goal: careerGoal.trim() || null,
  }
  const [existing] = await getMenteeDetails(academyId, { profile_id: profileId })
  if (existing) return updateMenteeDetails(academyId, existing.id, changes)
  return createMenteeDetails(academyId, { profile_id: profileId, bio: null, ...changes })
}
