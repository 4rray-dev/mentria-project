import { useRef, useState } from 'react'
import { Button, Modal, Textarea } from '../../components/ui'

/**
 * Talebi reddetme modalı. Gerekçe opsiyoneldir.
 * onConfirm(gerekçe) Promise döndürür; bitene kadar butonlar beklemede kalır.
 */
export default function RejectRequestModal({ open, menteeName, onClose, onConfirm }) {
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const reasonRef = useRef(null)

  const close = () => {
    setReason('')
    onClose()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      await onConfirm(reason.trim())
      setReason('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : close}
      title="Talebi reddet"
      description={`${menteeName} talebinin reddedildiğini bildirim olarak görecek.`}
      initialFocusRef={reasonRef}
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <Textarea
          ref={reasonRef}
          id="reject-reason"
          label="Gerekçe (opsiyonel)"
          rows={4}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          hint="Yazarsan mentee taleplerinde görür."
        />
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={close} disabled={submitting}>
            Vazgeç
          </Button>
          <Button type="submit" variant="danger" loading={submitting}>
            Reddet
          </Button>
        </div>
      </form>
    </Modal>
  )
}
