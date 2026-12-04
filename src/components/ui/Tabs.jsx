import { useId, useRef, useState } from 'react'
import { cn } from '../../utils/cn.js'

/**
 * Sekmeler. Ok tuşları (← →), Home ve End ile gezilir.
 *
 * <Tabs label="Görüşmeler" items={[
 *   { value: 'upcoming', label: 'Yaklaşan', count: 3, content: <UpcomingList /> },
 *   { value: 'past', label: 'Geçmiş', content: <PastList /> },
 * ]} />
 * Kontrollü kullanım: value + onChange
 */
export default function Tabs({ items, value, defaultValue, onChange, label, className }) {
  const baseId = useId()
  const [internalValue, setInternalValue] = useState(defaultValue ?? items[0]?.value)
  const activeValue = value ?? internalValue
  const tabRefs = useRef({})

  const select = (next) => {
    if (value === undefined) setInternalValue(next)
    onChange?.(next)
  }

  const handleKeyDown = (event, index) => {
    const last = items.length - 1
    let nextIndex = null
    if (event.key === 'ArrowRight') nextIndex = index === last ? 0 : index + 1
    if (event.key === 'ArrowLeft') nextIndex = index === 0 ? last : index - 1
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = last
    if (nextIndex === null) return

    event.preventDefault()
    const nextValue = items[nextIndex].value
    select(nextValue)
    tabRefs.current[nextValue]?.focus()
  }

  const activeItem = items.find((item) => item.value === activeValue)

  return (
    <div className={cn('space-y-4', className)}>
      <div
        role="tablist"
        aria-label={label}
        className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-page p-1"
      >
        {items.map((item, index) => {
          const selected = item.value === activeValue
          return (
            <button
              key={item.value}
              ref={(element) => {
                tabRefs.current[item.value] = element
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.value}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.value}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(item.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-small whitespace-nowrap transition-colors focus-ring',
                selected ? 'bg-brand font-bold text-on-brand' : 'text-muted hover:text-ink',
              )}
            >
              {item.label}
              {item.count !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 text-small',
                    selected ? 'bg-on-brand text-brand' : 'bg-line text-ink',
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {activeItem && (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeItem.value}`}
          aria-labelledby={`${baseId}-tab-${activeItem.value}`}
          tabIndex={0}
          className="rounded-input focus-ring"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  )
}
