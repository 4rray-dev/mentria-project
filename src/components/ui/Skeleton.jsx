import { cn } from '../../utils/cn.js'

/**
 * Veri yüklenirken içeriğin yerini tutan gri kutu. Boyutu className ile verilir.
 * <Skeleton className="h-4 w-40" /> · yuvarlak: <Skeleton className="size-10 rounded-full" />
 */
export default function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-input bg-line', className)} />
}
