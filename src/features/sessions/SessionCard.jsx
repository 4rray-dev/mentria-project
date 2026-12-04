import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, StatusTag } from '../../components/ui'
import {
  formatTimeRange,
  hasStarted,
  ratingLabel,
  sessionFormatters as formatters,
} from './sessionFormat.js'

function NoteDetails({ note }) {
  return (
    <details className="group rounded-input border border-line px-4 py-3">
      <summary className="cursor-pointer text-small font-bold focus-ring">Görüşme notu</summary>
      <dl className="mt-3 space-y-3 text-small">
        <div>
          <dt className="text-muted">Konuşulanlar</dt>
          <dd className="whitespace-pre-line">{note.content}</dd>
        </div>
        {note.action_items && (
          <div>
            <dt className="text-muted">Ödev / aksiyon</dt>
            <dd className="whitespace-pre-line">{note.action_items}</dd>
          </div>
        )}
        {note.rating != null && (
          <div>
            <dt className="text-muted">Mentee değerlendirmesi</dt>
            <dd>{ratingLabel(note.rating)}</dd>
          </div>
        )}
      </dl>
    </details>
  )
}

/**
 * Görüşme kartı: tarih, saat, karşı taraf, konu, link, durum.
 * Mentor: saati gelen planlı görüşmeye not girer (Tamamlandı / Katılmadı), planlı görüşmenin linkini düzenler.
 * Mentee: notu salt okunur görür.
 */
export default function SessionCard({
  session,
  counterpart,
  note,
  isMentor,
  now,
  busy = false,
  onWriteNote,
  onEditLink,
}) {
  const start = new Date(session.scheduled_at)
  const isScheduled = session.status === 'scheduled'
  const started = hasStarted(session, now)
  const awaitingNote = isScheduled && started

  return (
    <Card as="article" padding="sm" className="space-y-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <time
          dateTime={session.scheduled_at}
          title={formatters.full.format(start)}
          className="flex size-16 shrink-0 flex-col items-center justify-center rounded-input bg-line"
        >
          <span className="text-h2 leading-none font-extrabold">
            {formatters.day.format(start)}
          </span>
          <span className="text-small font-bold uppercase">
            {formatters.month.format(start).toLocaleUpperCase('tr')}
          </span>
        </time>

        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="font-bold">Konu: {session.topic}</h3>
          <p className="text-small text-muted">
            <span className="sr-only">{formatters.full.format(start)}, </span>
            {formatTimeRange(session)} ·{' '}
            {counterpart ? (
              <Link to={`/profile/${counterpart.id}`} className="link">
                {counterpart.name}
              </Link>
            ) : (
              'Bilinmeyen kullanıcı'
            )}
          </p>
          {isScheduled &&
            (session.meeting_url ? (
              <a
                href={session.meeting_url}
                target="_blank"
                rel="noopener noreferrer"
                className="link inline-flex items-center gap-1 text-small"
              >
                Görüşme linki
                <ExternalLink size={14} aria-hidden="true" />
                <span className="sr-only">(yeni sekmede açılır)</span>
              </a>
            ) : (
              <p className="text-small text-muted">
                {isMentor ? 'Görüşme linki eklenmedi.' : 'Görüşme linkini mentorun ekleyecek.'}
              </p>
            ))}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          {awaitingNote ? (
            <StatusTag label="Not bekliyor" tone="warning" />
          ) : (
            <StatusTag status={session.status} />
          )}
          {isMentor && isScheduled && (
            <div className="flex flex-wrap gap-2">
              {onEditLink && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() => onEditLink(session)}
                >
                  Linki düzenle
                </Button>
              )}
              {started && (
                <Button size="sm" disabled={busy} onClick={() => onWriteNote(session)}>
                  Not gir
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {!isMentor && awaitingNote && (
        <p className="text-small text-muted">
          Mentorun görüşme notunu girdiğinde burada görünecek.
        </p>
      )}
      {session.status === 'completed' && note && <NoteDetails note={note} />}
    </Card>
  )
}
