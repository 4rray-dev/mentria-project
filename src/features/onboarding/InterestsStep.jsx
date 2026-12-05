import { FieldError, Icon3D } from '../../components/ui'
import { LEVELS } from '../profile/profileFields.js'
import ChoiceChip from './ChoiceChip.jsx'
import { MAX_INTERESTS } from './onboarding.js'

/** 2. adım: ilgi alanları (çoklu seçim) ve seviye (tek seçim) */
export default function InterestsStep({ options, values, errors, onChange }) {
  const { interests, level } = values
  const isFull = interests.length >= MAX_INTERESTS

  const toggleInterest = (interest) =>
    onChange({
      interests: interests.includes(interest)
        ? interests.filter((item) => item !== interest)
        : [...interests, interest],
    })

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Icon3D name="light-bulb" size={64} alt="" loading="eager" />
        <h1 className="text-h1">Sana uygun mentorları önerelim</h1>
        <p className="text-muted">
          Seçimlerin profiline kaydedilir; sonra profilinden değiştirebilirsin.
        </p>
      </div>

      <fieldset
        className="space-y-3"
        aria-describedby={
          errors.interests ? 'onboarding-interests-error' : 'onboarding-interests-hint'
        }
      >
        <legend className="mb-1 font-bold">İlgi alanların</legend>
        <p id="onboarding-interests-hint" className="text-small text-muted">
          En fazla {MAX_INTERESTS} alan seçebilirsin · {interests.length} seçili
        </p>
        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const checked = interests.includes(option)
            return (
              <ChoiceChip
                key={option}
                name="interests"
                value={option}
                checked={checked}
                disabled={!checked && isFull}
                onChange={() => toggleInterest(option)}
              >
                {option}
              </ChoiceChip>
            )
          })}
        </div>
        <FieldError id="onboarding-interests-error">{errors.interests}</FieldError>
      </fieldset>

      <fieldset
        className="space-y-3"
        aria-describedby={errors.level ? 'onboarding-level-error' : undefined}
      >
        <legend className="mb-1 font-bold">Seviyen</legend>
        <div className="flex flex-wrap gap-2">
          {LEVELS.map((item) => (
            <ChoiceChip
              key={item.value}
              type="radio"
              name="level"
              value={item.value}
              checked={level === item.value}
              onChange={() => onChange({ level: item.value })}
            >
              {item.label}
            </ChoiceChip>
          ))}
        </div>
        <FieldError id="onboarding-level-error">{errors.level}</FieldError>
      </fieldset>
    </div>
  )
}
