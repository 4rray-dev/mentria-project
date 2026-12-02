import { Link } from 'react-router-dom'
import { Avatar, Card, StatusTag } from '../../components/ui'

/**
 * Mentor listesindeki kart.
 * mentor: { id, name, avatarUrl, title, expertise, capacity, menteeCount, freeSlots }
 */
export default function MentorCard({ mentor }) {
  const { id, name, avatarUrl, title, expertise, capacity, menteeCount, freeSlots } = mentor
  const isFull = freeSlots === 0

  return (
    <Card as="article" className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar src={avatarUrl} name={name} size="lg" />
        <div className="min-w-0">
          <h2 className="truncate text-h3">{name}</h2>
          {title && <p className="truncate text-small text-muted">{title}</p>}
        </div>
      </div>

      {expertise.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Uzmanlık alanları">
          {expertise.map((area) => (
            <li key={area} className="rounded-full bg-line px-2.5 py-0.5 text-small text-ink">
              {area}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <div className="flex flex-col gap-1">
          {isFull ? (
            <StatusTag label="Dolu" tone="danger" />
          ) : (
            <StatusTag label={`${freeSlots} boş kontenjan`} tone="success" />
          )}
          <p className="text-small text-muted">
            Kontenjan: {menteeCount} / {capacity}
          </p>
        </div>
        <Link
          to={`/mentee/mentors/${id}`}
          className="rounded-full bg-ink px-4 py-2 text-small font-bold text-page transition hover:opacity-90 focus-ring"
        >
          Detay<span className="sr-only">: {name}</span>
        </Link>
      </div>
    </Card>
  )
}
