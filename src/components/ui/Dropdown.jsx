import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '../../utils/cn.js'
import { ChevronDownIcon } from './icons.jsx'

/**
 * Açılır menü. Klavye: ↓ ↑ Home End ile gezinme, Enter ile seçme, ESC ile kapatma.
 *
 * <Dropdown label="İşlemler" items={[
 *   { label: 'Düzenle', onSelect: handleEdit },
 *   { label: 'Sil', onSelect: handleDelete, danger: true },
 * ]} />
 * Sadece ikonlu buton için: trigger={<DotsIcon />} (label ekran okuyucu için yine gerekli)
 */
export default function Dropdown({ label, items, trigger, align = 'end', className }) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)
  const triggerRef = useRef(null)
  const itemRefs = useRef([])
  const menuId = useId()

  // Açılınca ilk seçeneğe odaklan; dışarı tıklanınca kapat
  useEffect(() => {
    if (!open) return undefined
    itemRefs.current.find((element) => element && !element.disabled)?.focus()

    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  const closeAndFocusTrigger = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  const moveFocus = (target) => {
    const enabled = itemRefs.current.filter((element) => element && !element.disabled)
    if (enabled.length === 0) return
    const current = enabled.indexOf(document.activeElement)
    let next = 0
    if (target === 'last') next = enabled.length - 1
    else if (target === 'next') next = current === enabled.length - 1 ? 0 : current + 1
    else if (target === 'prev') next = current <= 0 ? enabled.length - 1 : current - 1
    enabled[next].focus()
  }

  const handleMenuKeyDown = (event) => {
    const actions = {
      ArrowDown: () => moveFocus('next'),
      ArrowUp: () => moveFocus('prev'),
      Home: () => moveFocus('first'),
      End: () => moveFocus('last'),
      Escape: closeAndFocusTrigger,
    }
    if (event.key === 'Tab') {
      setOpen(false)
      return
    }
    const action = actions[event.key]
    if (action) {
      event.preventDefault()
      // ESC menüyü kapatır; menü bir Modal içindeyse Modal'ı kapatmasın
      if (event.key === 'Escape') event.stopPropagation()
      action()
    }
  }

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
    }
  }

  return (
    <div ref={wrapperRef} className={cn('relative inline-block', className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={trigger ? label : undefined}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          'inline-flex items-center gap-2 rounded-full text-ink transition-colors hover:bg-page focus-ring',
          trigger ? 'p-2' : 'h-11 border border-line bg-surface px-4 font-bold',
        )}
      >
        {trigger ?? (
          <>
            {label}
            <ChevronDownIcon />
          </>
        )}
      </button>

      {open && (
        <ul
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={handleMenuKeyDown}
          className={cn(
            'absolute z-40 mt-2 min-w-48 rounded-card border border-line bg-surface p-1.5 shadow-soft dark:shadow-none',
            align === 'end' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((item, index) => (
            <li key={item.label} role="none">
              <button
                ref={(element) => {
                  itemRefs.current[index] = element
                }}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={item.disabled}
                onClick={() => {
                  closeAndFocusTrigger()
                  item.onSelect?.()
                }}
                className={cn(
                  'flex w-full items-center rounded-input px-3 py-2 text-left hover:bg-page focus:bg-page focus-ring disabled:cursor-not-allowed disabled:opacity-50',
                  item.danger ? 'text-danger' : 'text-ink',
                )}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
