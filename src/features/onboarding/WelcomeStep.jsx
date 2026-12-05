import { Icon3D } from '../../components/ui'

const FEATURES = [
  { icon: 'compass', text: 'İlgi alanına uygun mentoru bul, mentorluk talebi gönder' },
  { icon: 'calendar', text: 'Mentorunun müsait saatlerinden görüşme planla' },
  { icon: 'bullseye', text: 'Hedeflerini adım adım takip et, ilerlemeni gör' },
]

/** 1. adım: MENTRIA tanıtımı */
export default function WelcomeStep({ firstName }) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Icon3D name="waving-hand" size={80} alt="" loading="eager" />
        <h1 className="text-h1">Merhaba {firstName}, MENTRIA&apos;ya hoş geldin</h1>
        <p className="text-muted">
          MENTRIA, akademindeki deneyimli mentorlarla seni buluşturur. Birkaç soruyla sana uygun
          mentorları önerelim.
        </p>
      </div>
      <ul className="space-y-3">
        {FEATURES.map((feature) => (
          <li key={feature.icon} className="flex items-center gap-3">
            <Icon3D name={feature.icon} size={40} alt="" />
            <span>{feature.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
