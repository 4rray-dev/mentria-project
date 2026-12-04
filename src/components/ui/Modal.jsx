import { useEffect, useId, useRef } from 'react'
import { cn } from '../../utils/cn.js'
import { CloseIcon } from './icons.jsx'

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
}

/**
 * Tarayıcının kendi <dialog> öğesini kullanır: odak modalın içinde kalır, arka plan tıklanamaz.
 * ESC ve dış tıklama onClose'u çağırır; modalı kapatmak üst bileşenin işidir (open=false).
 *
 * <Modal open={open} onClose={() => setOpen(false)} title="Başlık" footer={<Button>Kaydet</Button>}>
 *   İçerik
 * </Modal>
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  initialFocusRef,
  hideCloseButton = false,
  className,
}) {
  const dialogRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      initialFocusRef?.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open, initialFocusRef])

  // ESC'yi kendimiz dinliyoruz: tarayıcı eklentileri <dialog>'un kendi ESC davranışını bozabiliyor.
  // ESC'yi kendisi kullanan iç bileşenler (Dropdown, SearchInput) olayı buraya ulaştırmaz.
  const handleKeyDown = (event) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    onClose?.()
  }

  // Yedek: tarayıcı yine de kapatma isteği gönderirse kendisi kapatmasın, kararı üst bileşene bıraksın
  const handleCancel = (event) => {
    event.preventDefault()
    onClose?.()
  }

  // Dış tıklama: tıklanan öğe <dialog>'un kendisiyse (iç kutu değil) arka plana tıklanmıştır
  const handleClick = (event) => {
    if (event.target === event.currentTarget) onClose?.()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onKeyDown={handleKeyDown}
      onCancel={handleCancel}
      onClick={handleClick}
      className={cn(
        'm-auto w-[calc(100%-2rem)] rounded-card border border-line bg-surface p-0 text-ink shadow-soft backdrop:bg-black/50 dark:shadow-none',
        sizes[size],
        className,
      )}
    >
      <div className="space-y-5 p-6">
        {(title || !hideCloseButton) && (
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              {title && (
                <h2 id={titleId} className="text-h3">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descriptionId} className="text-muted">
                  {description}
                </p>
              )}
            </div>
            {!hideCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                className="-mt-1 -mr-2 rounded-full p-2 text-muted hover:bg-page hover:text-ink focus-ring"
              >
                <CloseIcon />
              </button>
            )}
          </div>
        )}
        {children}
        {footer && <div className="flex flex-wrap justify-end gap-3">{footer}</div>}
      </div>
    </dialog>
  )
}
