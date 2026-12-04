import { useRef, useState } from 'react'
import { Button, Modal, Textarea } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { createRequest, getRequests } from '../../services/mentorshipRequests.js'
import { notify } from '../../services/notifications.js'

const MIN_MESSAGE_LENGTH = 50
const MESSAGE_ID = 'request-message'

/**
 * Mentorluk talebi modalı. Talep kaydedilir, mentora bildirim oluşturulur.
 * mentor: { id, name } · onSent(talep): gönderim başarılı olunca çağrılır
 */
export default function RequestModal({ open, onClose, mentor, onSent }) {
  const { academyId, currentUser } = useAuth()
  const [message, setMessage] = useState('')
  const [error, setError] = useState()
  const [submitting, setSubmitting] = useState(false)
  const messageRef = useRef(null)

  const length = message.trim().length

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (length < MIN_MESSAGE_LENGTH) {
      setError(`Mesajın en az ${MIN_MESSAGE_LENGTH} karakter olmalı (şu an ${length}).`)
      messageRef.current?.focus()
      return
    }

    setSubmitting(true)
    try {
      // Aynı mentora bekleyen talep varsa ya da zaten eşleşilmişse yeni talep oluşturulmaz
      // (ör. iki sekmeden gönderim)
      const existing = await getRequests(academyId, {
        mentee_id: currentUser.id,
        mentor_id: mentor.id,
      })
      const accepted = existing.find((req) => req.status === 'accepted')
      if (accepted) {
        toast.warning('Bu mentor zaten senin mentorun.')
        onClose()
        return
      }
      const pending = existing.find((req) => req.status === 'pending')
      if (pending) {
        toast.warning('Bu mentora zaten bekleyen bir talebin var.')
        onSent(pending)
        return
      }

      const request = await createRequest(academyId, {
        mentee_id: currentUser.id,
        mentor_id: mentor.id,
        message: message.trim(),
        status: 'pending',
      })
      await notify(academyId, {
        user_id: mentor.id,
        type: 'request_received',
        message: `${currentUser.first_name} ${currentUser.last_name} sana mentorluk talebi gönderdi.`,
      })

      toast.success(`Talebin ${mentor.name} adlı mentora gönderildi.`)
      setMessage('')
      onSent(request)
    } catch {
      toast.error('Talep gönderilemedi. Lütfen tekrar dene.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mentorluk talebi gönder"
      description={`${mentor.name} talebini inceleyip yanıtlayacak.`}
      initialFocusRef={messageRef}
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <Textarea
          ref={messageRef}
          id={MESSAGE_ID}
          label="Kendini ve hedefini anlat"
          rows={6}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value)
            if (error) setError(undefined)
          }}
          hint={`En az ${MIN_MESSAGE_LENGTH} karakter · ${length} / ${MIN_MESSAGE_LENGTH}`}
          error={error}
          required
        />
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            Vazgeç
          </Button>
          <Button type="submit" loading={submitting}>
            Gönder
          </Button>
        </div>
      </form>
    </Modal>
  )
}
