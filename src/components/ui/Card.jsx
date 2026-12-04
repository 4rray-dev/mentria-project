import { cn } from '../../utils/cn.js'

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
}

/** Kullanım: <Card padding="md">...</Card> · başka etiket için: <Card as="section"> */
export default function Card({ as: Component = 'div', padding = 'md', className, ...props }) {
  return (
    <Component
      className={cn(
        'rounded-card border border-line bg-surface shadow-soft dark:shadow-none',
        paddings[padding],
        className,
      )}
      {...props}
    />
  )
}
