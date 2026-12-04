import { useRef, useState } from 'react'
import { Button, DatePicker, Input, Modal, Textarea } from '../../components/ui'

/**
 * Hedef oluşturma / düzenleme modalı (yalnızca mentor).
 * goal verilirse düzenleme modundadır. onSave(değerler) true dönerse modal kapanır.
 */
export default function GoalFormModal({ goal, menteeName, onClose, onSave }) {
  const [values, setValues] = useState({
    title: goal?.title ?? '',
    description: goal?.description ?? '',
    target_date: goal?.target_date ?? '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const titleRef = useRef(null)

  const change = (field) => (event) => {
    setValues({ ...values, [field]: event.target.value })
    setErrors({ ...errors, [field]: undefined })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {
      title: values.title.trim() ? undefined : 'Hedef başlığını yaz.',
      target_date: values.target_date ? undefined : 'Hedef tarihi seç.',
    }
    setErrors(nextErrors)
    if (nextErrors.title || nextErrors.target_date) {
      if (nextErrors.title) titleRef.current?.focus()
      return
    }

    setSaving(true)
    const done = await onSave({
      title: values.title.trim(),
      description: values.description.trim() || null,
      target_date: values.target_date,
    })
    if (!done) setSaving(false)
  }

  return (
    <Modal
      open
      onClose={saving ? undefined : onClose}
      title={goal ? 'Hedefi düzenle' : 'Yeni hedef'}
      description={`${menteeName} ile eşleşmen için`}
      initialFocusRef={titleRef}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Vazgeç
          </Button>
          <Button type="submit" form="goal-form" loading={saving}>
            {goal ? 'Kaydet' : 'Hedefi oluştur'}
          </Button>
        </>
      }
    >
      <form id="goal-form" noValidate onSubmit={handleSubmit} className="space-y-4">
        <Input
          ref={titleRef}
          id="goal-title"
          label="Başlık"
          required
          value={values.title}
          error={errors.title}
          onChange={change('title')}
        />
        <Textarea
          id="goal-description"
          label="Açıklama"
          rows={3}
          value={values.description}
          onChange={change('description')}
        />
        <DatePicker
          id="goal-target-date"
          label="Hedef tarih"
          required
          value={values.target_date}
          error={errors.target_date}
          onChange={change('target_date')}
        />
      </form>
    </Modal>
  )
}
