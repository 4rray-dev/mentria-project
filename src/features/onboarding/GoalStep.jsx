import { Icon3D, Textarea } from '../../components/ui'
import { MAX_CAREER_GOAL_LENGTH } from '../profile/profileFields.js'

/** 3. adım: kariyer hedefi (opsiyonel) */
export default function GoalStep({ value, onChange }) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Icon3D name="seedling" size={64} alt="" loading="eager" />
        <h1 className="text-h1">Kariyer hedefin ne?</h1>
        <p className="text-muted">
          Mentorun seni daha iyi tanısın. İstersen boş bırakıp sonra profilinden ekleyebilirsin.
        </p>
      </div>
      <Textarea
        id="onboarding-career-goal"
        label="Kariyer hedefin"
        rows={5}
        maxLength={MAX_CAREER_GOAL_LENGTH}
        placeholder="Ör. Altı ay içinde junior frontend geliştirici olarak ilk işimi bulmak"
        hint={`${value.length} / ${MAX_CAREER_GOAL_LENGTH}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
