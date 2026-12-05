import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, EmptyState, Icon3D } from '../../components/ui'
import MentorCard from '../mentors/MentorCard.jsx'

const linkClass =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 font-bold transition focus-ring'

/** Akış sonu: ilgi alanlarıyla eşleşen önerilen mentorlar ve mentor listesine geçiş */
export default function SuggestedMentors({ mentors }) {
  return (
    <section className="space-y-6">
      <header className="space-y-3">
        <Icon3D name="party-popper" size={64} alt="" loading="eager" />
        <h1 className="text-h1">Profilin hazır</h1>
        <p className="flex items-center gap-2 text-muted">
          {mentors.length > 0 && <Icon3D name="sparkles" size={28} alt="" />}
          {mentors.length > 0
            ? 'İlgi alanlarına göre sana önerdiğimiz mentorlar:'
            : 'Mentor listesinden sana uygun bir mentor seçebilirsin.'}
        </p>
      </header>

      {mentors.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {mentors.map((mentor) => (
            <li key={mentor.id}>
              <MentorCard mentor={mentor} />
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <EmptyState
            icon={<Icon3D name="magnifying-glass" size={64} alt="" />}
            title="İlgi alanlarına uygun mentor bulunamadı"
            description="Akademindeki tüm mentorlara göz atabilirsin."
          />
        </Card>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          to="/mentee/mentors"
          className={`${linkClass} bg-brand text-on-brand hover:brightness-95`}
        >
          Tüm mentorları gör
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <Link to="/mentee" className={`${linkClass} border border-line text-ink hover:bg-line`}>
          Ana sayfaya git
        </Link>
      </div>
    </section>
  )
}
