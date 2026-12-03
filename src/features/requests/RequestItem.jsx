import { Avatar, Card, StatusTag } from '../../components/ui'
import { timeAgo } from '../../utils/date.js'

/**
 * Talep listelerindeki tek satır (Gelen Talepler ve Taleplerim).
 * person: { name, avatarUrl, subtitle? } · request: mentorship_requests kaydı · actions: butonlar
 */
export default function RequestItem({ person, request, actions }) {
  return (
    <Card
      as="article"
      className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"
    >
      <div className="flex min-w-0 items-start gap-3">
        <Avatar src={person.avatarUrl} name={person.name} />
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-bold">
              {person.name}
              {person.subtitle && (
                <span className="font-normal text-muted"> · {person.subtitle}</span>
              )}
            </h2>
            <StatusTag status={request.status} />
            <time dateTime={request.created_at} className="text-small text-muted">
              {timeAgo(request.created_at)}
            </time>
          </div>
          <p className="text-muted">{request.message}</p>
          {request.status === 'rejected' && request.rejection_reason && (
            <p className="text-small">
              <span className="font-bold">Gerekçe:</span> {request.rejection_reason}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2 md:justify-end">{actions}</div>}
    </Card>
  )
}
