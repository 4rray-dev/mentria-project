import { Star } from 'lucide-react'
import { useState } from 'react'
import { Button, Modal, Textarea } from '../../components/ui'
import { cn } from '../../utils/cn.js'
import { formatTimeRange, ratingLabel } from './sessionFormat.js'

const MIN_NOTE_LENGTH = 10
const MAX_CONTENT_LENGTH = 2000
const MAX_ACTION_LENGTH = 1000
const RATINGS = [1, 2, 3, 4, 5]

function RatingField({ value, onChange }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-small text-ink">Mentee değerlendirmesi (opsiyonel)</legend>
      <div className="flex items-center gap-1">
        {RATINGS.map((rating) => (
          <label key={rating} className="cursor-pointer">
            <input
              type="radio"
              name="session-rating"
              value={rating}
              checked={value === rating}
              onChange={() => onChange(rating)}
              className="peer sr-only"
            />
            <span className="sr-only">{ratingLabel(rating)}</span>
            <Star
              size={28}
              aria-hidden="true"
              className={cn(
                'rounded-input p-0.5 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-ink',
                value && rating <= value ? 'fill-brand text-ink' : 'text-muted',
              )}
            />
          </label>
        ))}
        {value ? (
          <>
            <span className="ml-2 text-small text-muted">{ratingLabel(value)}</span>
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => onChange(null)}>
              Temizle
            </Button>
          </>
        ) : null}
      </div>
    </fieldset>
  )
}

/**
 * Mentorun görüşme notu: konuşulanlar (zorunlu), ödev / aksiyon, mentee değerlendirmesi (1–5).
 * Not girilmeden "Tamamlandı" pasiftir. "Katılmadı" görüşmeyi no-show olarak kapatır.
 * key={session.id} ile kullanılır; her açılışta form temiz gelir.
 *
 * onComplete({ content, action_items, rating }) · onNoShow() → Promise
 */
export default function SessionNoteForm({
  session,
  counterpartName,
  onClose,
  onComplete,
  onNoShow,
}) {
  const [content, setContent] = useState('')
  const [actionItems, setActionItems] = useState('')
  const [rating, setRating] = useState(null)
  const [error, setError] = useState()
  const [confirmNoShow, setConfirmNoShow] = useState(false)
  const [saving, setSaving] = useState(null) // 'complete' | 'no_show'

  const hasNote = content.trim().length > 0

  const handleComplete = async () => {
    if (content.trim().length < MIN_NOTE_LENGTH) {
      setError(`Konuşulanları en az ${MIN_NOTE_LENGTH} karakterle yaz.`)
      document.getElementById('note-content')?.focus()
      return
    }
    setSaving('complete')
    const done = await onComplete({
      content: content.trim(),
      action_items: actionItems.trim() || null,
      rating,
    })
    if (!done) setSaving(null)
  }

  const handleNoShow = async () => {
    setSaving('no_show')
    const done = await onNoShow()
    if (!done) setSaving(null)
  }

  return (
    <Modal
      open
      onClose={saving ? undefined : onClose}
      title="Görüşme notu"
      description={`${counterpartName} · ${session.topic} · ${formatTimeRange(session)}`}
      footer={
        confirmNoShow ? (
          <>
            <Button
              variant="ghost"
              onClick={() => setConfirmNoShow(false)}
              disabled={Boolean(saving)}
            >
              Vazgeç
            </Button>
            <Button variant="danger" onClick={handleNoShow} loading={saving === 'no_show'}>
              Evet, katılmadı
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirmNoShow(true)}
              disabled={Boolean(saving)}
            >
              Katılmadı
            </Button>
            <Button
              onClick={handleComplete}
              disabled={!hasNote}
              loading={saving === 'complete'}
              aria-describedby={hasNote ? undefined : 'note-required-hint'}
            >
              Tamamlandı
            </Button>
          </>
        )
      }
    >
      {confirmNoShow ? (
        <p role="alert" className="text-small">
          <strong>{counterpartName}</strong> bu görüşmeye katılmadı olarak işaretlenecek. Görüşme
          kapanır ve raporlarda &quot;Katılmadı&quot; olarak sayılır.
        </p>
      ) : (
        <div className="space-y-4">
          <Textarea
            id="note-content"
            label="Konuşulanlar"
            required
            rows={4}
            maxLength={MAX_CONTENT_LENGTH}
            value={content}
            error={error}
            hint={`${content.length} / ${MAX_CONTENT_LENGTH}`}
            onChange={(event) => {
              setContent(event.target.value)
              if (error) setError(undefined)
            }}
          />
          <Textarea
            id="note-action-items"
            label="Ödev / aksiyon (opsiyonel)"
            rows={3}
            maxLength={MAX_ACTION_LENGTH}
            value={actionItems}
            onChange={(event) => setActionItems(event.target.value)}
          />
          <RatingField value={rating} onChange={setRating} />
          {!hasNote && (
            <p id="note-required-hint" className="text-small text-muted">
              &quot;Tamamlandı&quot; için önce konuşulanları yaz.
            </p>
          )}
        </div>
      )}
    </Modal>
  )
}
