import { useRef } from 'react'
import Button from './Button.jsx'
import Modal from './Modal.jsx'

/**
 * Onay penceresi. Açılınca odak güvenli seçenekte (Vazgeç) olur.
 *
 * <ConfirmDialog open={open} title="Talebi reddet?" description="Bu işlem geri alınamaz."
 *   confirmLabel="Reddet" onConfirm={handleReject} onCancel={() => setOpen(false)} loading={saving} />
 */
export default function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title = 'Emin misin?',
  description,
  confirmLabel = 'Onayla',
  cancelLabel = 'Vazgeç',
  tone = 'danger',
  loading = false,
}) {
  const cancelRef = useRef(null)

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onCancel}
      title={title}
      description={description}
      size="sm"
      initialFocusRef={cancelRef}
      hideCloseButton
      footer={
        <>
          <Button ref={cancelRef} variant="ghost" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  )
}
