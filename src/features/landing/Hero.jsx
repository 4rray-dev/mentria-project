import { Icon3D } from '../../components/ui'

// Logodaki iki figür (büyük: mentor, küçük: mentee), siyah zeminde neon sarı.
// Mentee'nin başındaki dolan "su": mentorun deneyimiyle adım adım dolan bilgi.
function MentorFigures() {
  return (
    <svg
      viewBox="60 40 170 230"
      role="img"
      aria-labelledby="hero-figures-title"
      className="h-auto w-full max-w-xs text-brand"
    >
      <title id="hero-figures-title">
        Büyük figür mentoru, küçük figür mentee’yi temsil ediyor
      </title>
      <defs>
        <clipPath id="hero-mentee-head">
          <circle cx="111" cy="110.5" r="17" />
        </clipPath>
      </defs>
      {/* Mentee (küçük figür) */}
      <circle cx="111" cy="110.5" r="21.5" fill="none" stroke="currentColor" strokeWidth="4" />
      <path
        clipPath="url(#hero-mentee-head)"
        fill="currentColor"
        fillOpacity="0.35"
        d="M84.5 112 q5.5 -5 11 0 t11 0 t11 0 t11 0 t11 0 V132 H84.5 Z"
      />
      <path
        clipPath="url(#hero-mentee-head)"
        fill="currentColor"
        d="M90 115 q5.5 -5 11 0 t11 0 t11 0 t11 0 V132 H90 Z"
      />
      <rect x="88" y="152" width="45" height="100" rx="22.5" fill="currentColor" />
      {/* Mentor (büyük figür) */}
      <circle cx="179" cy="74.5" r="25" fill="currentColor" />
      <rect x="157" y="115" width="44" height="137" rx="22" fill="currentColor" />
    </svg>
  )
}

/** Hero: siyah zemin, neon sarı vurgu, iki figürün hikâyesi ve "Demo Talep Et". */
export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="dark bg-page text-ink">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:px-8 md:py-24">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-small text-muted">
            <Icon3D name="graduation-cap" size={20} alt="" loading="eager" />
            Akademiler için mentorluk platformu
          </p>
          <h1
            id="hero-title"
            className="text-4xl leading-tight font-semibold tracking-tight md:text-6xl"
          >
            Akademin için mentorluk, <span className="text-brand">tek platformda.</span>
          </h1>
          <p className="max-w-xl text-body text-muted md:text-lg">
            Eşleştirmeden görüşme planlamaya, hedef takibinden raporlamaya kadar mentorluk
            programının her adımı MENTRIA’da. Sen programı yönet, mentorlar yol göstersin,
            mentee’ler büyüsün.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#demo"
              className="inline-flex h-12 items-center rounded-full bg-brand px-7 font-bold text-on-brand transition hover:brightness-95 focus-ring"
            >
              Demo Talep Et
            </a>
            <a
              href="#nasil-calisir"
              className="inline-flex h-12 items-center rounded-full border border-line px-7 font-bold transition-colors hover:bg-line focus-ring"
            >
              Nasıl çalışır?
            </a>
          </div>
        </div>

        <figure className="flex flex-col items-center gap-6">
          <div className="relative flex w-full justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-x-10 top-1/4 bottom-0 rounded-full bg-brand/10 blur-3xl"
            />
            <MentorFigures />
          </div>
          <figcaption className="grid w-full max-w-sm grid-cols-2 gap-3 text-small">
            <p className="rounded-card border border-line p-3">
              <span className="block font-bold text-brand">Büyük figür · Mentor</span>
              <span className="text-muted">Deneyimiyle yol gösterir.</span>
            </p>
            <p className="rounded-card border border-line p-3">
              <span className="block font-bold text-brand">Küçük figür · Mentee</span>
              <span className="text-muted">Her görüşmede biraz daha dolar.</span>
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
