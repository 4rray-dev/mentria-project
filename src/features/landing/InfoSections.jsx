import { Card, Icon3D } from '../../components/ui'
import { FAQ, FEATURES, STEPS } from './content.js'

export function SectionHeading({ id, eyebrow, title, description }) {
  return (
    <div className="mx-auto max-w-2xl space-y-3 text-center">
      <p className="text-small font-bold tracking-wide text-muted uppercase">{eyebrow}</p>
      <h2 id={id} className="text-3xl font-semibold tracking-tight md:text-4xl">
        {title}
      </h2>
      {description && <p className="text-muted">{description}</p>}
    </div>
  )
}

/** Nasıl çalışır: 4 adım */
export function HowItWorks() {
  return (
    <section
      id="nasil-calisir"
      aria-labelledby="how-title"
      className="mx-auto max-w-6xl scroll-mt-20 space-y-10 px-4 py-16 md:px-8 md:py-24"
    >
      <SectionHeading
        id="how-title"
        eyebrow="Nasıl çalışır?"
        title="Dört adımda mentorluk programı"
      />
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <Card className="h-full space-y-4">
              <div className="flex items-center justify-between">
                <Icon3D name={step.icon} size={56} alt="" />
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-full bg-brand font-extrabold text-on-brand"
                >
                  {index + 1}
                </span>
              </div>
              <h3 className="text-h3">
                <span className="sr-only">{index + 1}. </span>
                {step.title}
              </h3>
              <p className="text-small text-muted">{step.text}</p>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Özellikler: eşleşme, görüşme planlama, ilerleme takibi, raporlama */
export function Features() {
  return (
    <section
      id="ozellikler"
      aria-labelledby="features-title"
      className="scroll-mt-20 border-y border-line bg-surface"
    >
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-16 md:px-8 md:py-24">
        <SectionHeading
          id="features-title"
          eyebrow="Özellikler"
          title="Programın ihtiyacı olan her şey"
          description="Mentorluğun dağınık tablolarda, mesajlarda ve takvimlerde kaybolmasına son."
        />
        <ul className="grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <li key={feature.title}>
              <Card className="flex h-full gap-5 border border-line">
                <Icon3D name={feature.icon} size={64} alt="" className="shrink-0 self-start" />
                <div className="space-y-2">
                  <h3 className="text-h3">{feature.title}</h3>
                  <p className="text-small text-muted">{feature.text}</p>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** SSS: yerel <details> ile açılır kapanır (klavye ve ekran okuyucu desteği hazır) */
export function Faq() {
  return (
    <section
      id="sss"
      aria-labelledby="faq-title"
      className="mx-auto max-w-3xl scroll-mt-20 space-y-10 px-4 py-16 md:px-8 md:py-24"
    >
      <SectionHeading id="faq-title" eyebrow="SSS" title="Sık sorulan sorular" />
      <div className="space-y-3">
        {FAQ.map((item) => (
          <details key={item.question} className="group rounded-card border border-line bg-surface">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card px-5 py-4 font-bold focus-ring [&::-webkit-details-marker]:hidden">
              {item.question}
              <span
                aria-hidden="true"
                className="text-h3 leading-none text-muted transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="px-5 pb-5 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
