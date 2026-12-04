import { useState } from 'react'
import { Avatar, Button, Modal, Select, StatusTag } from '../../components/ui'
import { cn } from '../../utils/cn.js'
import { createMatch, hasPendingRequest } from './matching.js'

/**
 * Manuel eşleşme: mentee seç → kontenjanı uygun mentor seç.
 * Mentee'nin başka mentorları olabilir; zaten mentoru olan, kontenjanı dolu ya da pasif mentorlar
 * seçilemez. Kayıttan hemen önce kontenjan ve ikilinin durumu yeniden kontrol edilir.
 *
 * Açarken her seferinde temiz başlaması için üst bileşen key verir:
 * <MatchModal key={openCount} open={open} state={matchState} initialMenteeId={id} ... />
 */
export default function MatchModal({
  open,
  onClose,
  onMatched,
  onStale,
  academyId,
  state,
  initialMenteeId = '',
}) {
  const [menteeId, setMenteeId] = useState(initialMenteeId)
  const [mentorId, setMentorId] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const menteeOptions = [...state.activeMentees]
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
    .map((mentee) => ({
      value: mentee.id,
      label:
        mentee.mentorIds.length > 0
          ? `${mentee.name} (${mentee.mentorIds.length} mentoru var)`
          : mentee.name,
    }))
  const currentMentorIds = new Set(
    state.activeMentees.find((mentee) => mentee.id === menteeId)?.mentorIds ?? [],
  )

  // Boş kontenjanı en çok olan üstte; pasif mentorlar listede yok
  const mentors = state.mentorLoad
    .filter((mentor) => mentor.isActive)
    .sort((a, b) => b.freeSlots - a.freeSlots || a.name.localeCompare(b.name, 'tr'))

  const selectedMentor = mentors.find((mentor) => mentor.id === mentorId)
  const canSubmit = Boolean(
    menteeId &&
    selectedMentor &&
    selectedMentor.freeSlots > 0 &&
    !currentMentorIds.has(selectedMentor.id),
  )

  const handleClose = () => {
    if (!saving) onClose()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!canSubmit) {
      setError(menteeId ? 'Kontenjanı uygun bir mentor seç.' : 'Önce bir mentee seç.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const result = await createMatch(academyId, { menteeId, mentorId })
      if (result.warning) {
        setError(result.warning)
        setMentorId('')
        onStale()
      } else {
        onMatched(result.match)
      }
    } catch {
      setError('Eşleşme oluşturulamadı. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="lg"
      title="Manuel eşleşme"
      description="Mentee'yi seç, ardından kontenjanı uygun bir mentor seç."
      footer={
        <>
          <Button variant="ghost" onClick={handleClose} disabled={saving}>
            Vazgeç
          </Button>
          <Button type="submit" form="match-form" loading={saving} disabled={!canSubmit}>
            Eşleştir
          </Button>
        </>
      }
    >
      <form id="match-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        <Select
          label="1. Mentee"
          placeholder={menteeOptions.length ? 'Mentee seç' : 'Aktif mentee yok'}
          options={menteeOptions}
          value={menteeId}
          onChange={(event) => {
            setMenteeId(event.target.value)
            setError('')
          }}
          disabled={menteeOptions.length === 0}
        />

        <fieldset className="space-y-2" disabled={!menteeId}>
          <legend className="mb-2 font-bold">2. Mentor</legend>
          {!menteeId && <p className="text-small text-muted">Mentorları görmek için mentee seç.</p>}
          {menteeId && (
            <ul className="grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">
              {mentors.map((mentor) => {
                const isCurrent = currentMentorIds.has(mentor.id)
                const isFull = mentor.freeSlots === 0
                const unavailable = isFull || isCurrent
                const requested = hasPendingRequest(state.pendingPairs, menteeId, mentor.id)
                return (
                  <li key={mentor.id}>
                    <label
                      className={cn(
                        'relative flex h-full items-center gap-3 rounded-input border p-3',
                        unavailable
                          ? 'cursor-not-allowed border-line opacity-60'
                          : 'cursor-pointer border-line hover:border-ink',
                        mentorId === mentor.id && 'border-ink ring-2 ring-brand',
                      )}
                    >
                      <input
                        type="radio"
                        name="mentor"
                        value={mentor.id}
                        checked={mentorId === mentor.id}
                        disabled={unavailable}
                        onChange={() => {
                          setMentorId(mentor.id)
                          setError('')
                        }}
                        className="peer sr-only"
                      />
                      <span className="pointer-events-none absolute inset-0 rounded-input peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink" />
                      <Avatar name={mentor.name} src={mentor.profile.avatar_url} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{mentor.name}</span>
                        <span className="block truncate text-small text-muted">
                          {mentor.title || 'Mentor'}
                        </span>
                        <span className="mt-1 flex flex-wrap gap-1">
                          {isCurrent ? (
                            <StatusTag label="Zaten mentoru" tone="neutral" />
                          ) : (
                            <StatusTag
                              label={`Kontenjan ${mentor.menteeCount} / ${mentor.capacity}`}
                              tone={isFull ? 'danger' : 'success'}
                            />
                          )}
                          {requested && <StatusTag label="Talep göndermiş" tone="warning" />}
                        </span>
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          )}
        </fieldset>

        {error && (
          <p role="alert" className="rounded-input bg-danger/15 px-4 py-3 text-small">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
