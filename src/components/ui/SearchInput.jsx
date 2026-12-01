import { useRef, useState } from 'react'
import { cn } from '../../utils/cn.js'
import { CloseIcon, SearchIcon } from './icons.jsx'
import { controlBase, controlBorder, controlSizes } from './styles.js'

/**
 * Arama kutusu. Yazı varken × ile ya da ESC ile temizlenir.
 * <SearchInput value={query} onValueChange={setQuery} placeholder="Mentor ara" />
 * onValueChange yazılan metni doğrudan verir (event değil).
 */
export default function SearchInput({
  value,
  defaultValue = '',
  onValueChange,
  label = 'Ara',
  placeholder = 'Ara…',
  size = 'md',
  className,
  ...props
}) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const controlled = value !== undefined
  const currentValue = controlled ? value : internalValue
  const inputRef = useRef(null)

  const update = (next) => {
    if (!controlled) setInternalValue(next)
    onValueChange?.(next)
  }

  return (
    <div role="search" className={cn('relative', className)}>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
      <input
        ref={inputRef}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={currentValue}
        onChange={(event) => update(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && currentValue) {
            event.preventDefault()
            // ESC önce yazıyı temizler; kutu bir Modal içindeyse Modal'ı kapatmasın
            event.stopPropagation()
            update('')
          }
        }}
        className={cn(
          controlBase,
          controlBorder(false),
          controlSizes[size],
          'pr-11 pl-11 [&::-webkit-search-cancel-button]:appearance-none',
        )}
        {...props}
      />
      {currentValue && (
        <button
          type="button"
          onClick={() => {
            update('')
            inputRef.current?.focus()
          }}
          aria-label="Aramayı temizle"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-page hover:text-ink focus-ring"
        >
          <CloseIcon size={16} />
        </button>
      )}
    </div>
  )
}
