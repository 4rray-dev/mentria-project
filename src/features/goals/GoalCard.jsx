import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, DatePicker, Input, ProgressBar } from '../../components/ui'
import MilestoneList from './MilestoneList.jsx'
import { goalProgress } from './goalProgress.js'

const targetText = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const EMPTY_STEP = { title: '', due_date: '' }

// Mentorun hedefe adım eklediği satır içi form
function AddMilestoneForm({ goalId, onAdd }) {
  const [step, setStep] = useState(EMPTY_STEP)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {
      title: step.title.trim() ? undefined : 'Adım başlığını yaz.',
      due_date: step.due_date ? undefined : 'Son tarihi seç.',
    }
    setErrors(nextErrors)
    if (nextErrors.title || nextErrors.due_date) return

    setSaving(true)
    const done = await onAdd({ title: step.title.trim(), due_date: step.due_date })
    setSaving(false)
    if (done) setStep(EMPTY_STEP)
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-3 border-t border-line pt-4 sm:grid-cols-[1fr_12rem_auto] sm:items-start"
    >
      <Input
        id={`${goalId}-step-title`}
        label="Yeni adım"
        size="sm"
        value={step.title}
        error={errors.title}
        onChange={(event) => setStep({ ...step, title: event.target.value })}
      />
      <DatePicker
        id={`${goalId}-step-due`}
        label="Son tarih"
        size="sm"
        value={step.due_date}
        error={errors.due_date}
        onChange={(event) => setStep({ ...step, due_date: event.target.value })}
      />
      <Button type="submit" size="sm" variant="secondary" loading={saving} className="sm:mt-6">
        Adım ekle
      </Button>
    </form>
  )
}

/**
 * Hedef kartı: başlık, açıklama, hedef tarih, adımlardan hesaplanan ilerleme ve adım listesi.
 * Mentor hedefi düzenler ve adım ekler; adım işlemleri MilestoneList'e geçirilir.
 */
export default function GoalCard({
  goal,
  milestones,
  isMentor,
  todayKey,
  busyId,
  onEdit,
  onAddMilestone,
  ...milestoneActions
}) {
  const progress = goalProgress(milestones)

  return (
    <Card as="article" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2 className="text-h3">{goal.title}</h2>
          {goal.target_date && (
            <p className="text-small text-muted">
              Hedef tarih:{' '}
              <time dateTime={goal.target_date}>
                {targetText.format(new Date(`${goal.target_date}T00:00:00`))}
              </time>
            </p>
          )}
          {goal.description && <p className="text-muted">{goal.description}</p>}
        </div>
        {isMentor && (
          <Button variant="ghost" size="sm" onClick={() => onEdit(goal)}>
            <Pencil size={16} aria-hidden="true" />
            Düzenle
          </Button>
        )}
      </div>

      <ProgressBar value={progress} label="İlerleme" />

      <MilestoneList
        milestones={milestones}
        isMentor={isMentor}
        todayKey={todayKey}
        busyId={busyId}
        {...milestoneActions}
      />

      {isMentor && (
        <AddMilestoneForm goalId={goal.id} onAdd={(step) => onAddMilestone(goal, step)} />
      )}
    </Card>
  )
}
