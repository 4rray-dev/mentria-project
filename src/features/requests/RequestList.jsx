import { Card, EmptyState, Icon3D, Skeleton } from '../../components/ui'

/** Talep listesi. Liste boşsa EmptyState gösterilir. renderItem(talep) satırı çizer. */
export default function RequestList({
  requests,
  renderItem,
  emptyTitle,
  emptyDescription,
  emptyAction,
}) {
  if (requests.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<Icon3D name="envelope" size={64} alt="" />}
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      </Card>
    )
  }

  return (
    <ul className="space-y-3">
      {requests.map((request) => (
        <li key={request.id}>{renderItem(request)}</li>
      ))}
    </ul>
  )
}

/** Talepler yüklenirken gösterilen yer tutucu */
export function RequestListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      {[0, 1, 2].map((key) => (
        <Card key={key} className="flex items-start gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </Card>
      ))}
    </div>
  )
}
