import { useEffect, useMemo, useState } from 'react'
import { Button, Card, EmptyState, Icon3D, Pagination, Skeleton } from '../../components/ui'
import MentorCard from '../../features/mentors/MentorCard.jsx'
import MentorFilters from '../../features/mentors/MentorFilters.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useDataTable } from '../../hooks/useDataTable.js'
import { toast } from '../../hooks/useToast.js'
import { getMentorDetails } from '../../services/mentorDetails.js'
import { getRequests } from '../../services/mentorshipRequests.js'
import { getMentors } from '../../services/profiles.js'

const PAGE_SIZE = 6
const EMPTY_FILTERS = { query: '', expertise: '', onlyAvailable: false }
const collator = new Intl.Collator('tr')

// Mentor profili + mentor detayı + kabul edilmiş talepler → kartta gösterilen bilgi.
// Mevcut mentee sayısı, mentorun kabul ettiği taleplerden hesaplanır.
async function loadMentors(academyId) {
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

const normalize = (text) => text.trim().toLocaleLowerCase('tr')

// Arama, uzmanlık ve müsaitlik filtreleri birlikte uygulanır
function filterMentors(mentors, { query, expertise, onlyAvailable }) {
  const search = normalize(query)
  return mentors.filter(
    (mentor) =>
      (!search || normalize(mentor.name).includes(search)) &&
      (!expertise || mentor.expertise.includes(expertise)) &&
      (!onlyAvailable || mentor.freeSlots > 0),
  )
}

function MentorListSkeleton() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: PAGE_SIZE }, (_, index) => (
        <li key={index}>
          <Card className="space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-14 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-9 w-full" />
          </Card>
        </li>
      ))}
    </ul>
  )
}

export default function MentorList() {
  const { academyId } = useAuth()
  const [mentors, setMentors] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState(EMPTY_FILTERS)

  useEffect(() => {
    let ignore = false
    loadMentors(academyId)
      .then((data) => {
        if (!ignore) setMentors(data)
      })
      .catch(() => {
        if (!ignore) toast.error('Mentorlar yüklenemedi. Lütfen sayfayı yenile.')
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [academyId])

  const expertiseOptions = useMemo(
    () => [...new Set(mentors.flatMap((mentor) => mentor.expertise))].sort(collator.compare),
    [mentors],
  )
  const filteredMentors = useMemo(() => filterMentors(mentors, filters), [mentors, filters])
  const table = useDataTable({ rows: filteredMentors, pageSize: PAGE_SIZE })
  const hasFilters = Boolean(filters.query || filters.expertise || filters.onlyAvailable)

  // Filtre değişince ilk sayfaya dön
  const changeFilters = (next) => {
    setFilters(next)
    table.setPage(1)
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-h1">Mentor Bul</h1>
        <p className="text-muted">Akademindeki mentorlar</p>
      </header>

      <MentorFilters
        filters={filters}
        expertiseOptions={expertiseOptions}
        onChange={changeFilters}
      />

      {loading ? (
        <MentorListSkeleton />
      ) : filteredMentors.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Icon3D name="magnifying-glass" size={64} alt="" />}
            title={hasFilters ? 'Aramana uygun mentor bulunamadı' : 'Akademinde henüz mentor yok'}
            description={
              hasFilters
                ? 'Farklı bir isim ya da uzmanlık alanı deneyebilirsin.'
                : 'Mentorlar eklendiğinde burada görünecek.'
            }
            action={
              hasFilters && (
                <Button variant="ghost" onClick={() => changeFilters(EMPTY_FILTERS)}>
                  Filtreleri temizle
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {table.rows.map((mentor) => (
              <li key={mentor.id}>
                <MentorCard mentor={mentor} />
              </li>
            ))}
          </ul>
          <Pagination
            page={table.page}
            pageCount={table.pageCount}
            onPageChange={table.setPage}
            totalItems={table.totalItems}
            pageSize={table.pageSize}
          />
        </>
      )}
    </section>
  )
}
