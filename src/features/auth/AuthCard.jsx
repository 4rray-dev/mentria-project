import { useLayoutEffect, useRef, useState } from 'react'
import {
  CalendarClock,
  Check,
  GraduationCap,
  Handshake,
  KeyRound,
  Mail,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
  Video,
} from 'lucide-react'

/**
 * Giriş, kayıt ve şifremi unuttum sayfalarının ortak çerçevesi.
 * Solda başlık + form (en fazla 400px); geniş ekranda (lg) sağda koyu marka paneli.
 * Telefonda ve tablette yalnızca form görünür.
 */
export default function AuthCard({ icon, title, description, children, footer }) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-10 md:px-8 md:py-12 lg:grid-cols-2">
      <div className="flex items-center justify-center">
        <div className="w-full max-w-[400px] space-y-6">
          <div className="space-y-3 text-center">
            {icon && <AuthIcon name={icon} />}
            <h1 className="text-h1">{title}</h1>
            {description && <p className="text-muted">{description}</p>}
          </div>
          {children}
          {footer && <div className="text-center text-muted">{footer}</div>}
        </div>
      </div>
      <BrandPanel />
    </div>
  )
}

/* ---------- Form üstü ikon ---------- */

// Sayfaların verdiği ikon adları (Login: waving-hand, Register: graduation-cap,
// ForgotPassword: locked / envelope) form üstünde çizgi ikona karşılık gelir
const AUTH_ICONS = {
  'waving-hand': UserRound,
  'graduation-cap': GraduationCap,
  locked: KeyRound,
  envelope: Mail,
}

// Limon halkalı çizgi ikon: beyaz daire, altta limona dönen yumuşak hale
function AuthIcon({ name }) {
  const Icon = AUTH_ICONS[name] ?? UserRound
  return (
    <div aria-hidden="true" className="relative mx-auto flex size-14 items-center justify-center">
      <div className="absolute inset-0 scale-125 rounded-full bg-brand/35 mask-b-from-20% mask-b-to-100%" />
      <div className="relative flex size-14 items-center justify-center rounded-full bg-surface ring-1 ring-brand-ink/15 ring-inset">
        <Icon size={24} strokeWidth={1.75} className="text-brand-ink" />
      </div>
    </div>
  )
}

/* ---------- Marka paneli ---------- */

// Metinler tanıtım sayfasıyla (features/landing/content.js, Hero) aynı anlatımda
const HIGHLIGHTS = [
  { icon: Handshake, text: 'Uzmanlık alanına göre mentorunu bul, mentorluk talebi gönder.' },
  { icon: CalendarClock, text: 'Mentorunun müsait saatlerinden görüşme planla.' },
  { icon: Target, text: 'Hedeflerini adım adım takip et, ilerlemeni gör.' },
]

// Panel iki temada da koyu (bg-auth-panel); yazılar bu yüzden sabit beyaz ve beyazın saydam tonları
function BrandPanel() {
  return (
    <div className="relative hidden min-h-[720px] flex-col justify-end overflow-hidden rounded-card bg-auth-panel p-10 text-white lg:flex">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-brand/30 via-brand/5 to-transparent"
      />
      <Scene />
      <div className="relative max-w-md space-y-6">
        <span className="inline-block rounded-full bg-brand px-3 py-1 text-small font-bold text-on-brand">
          Akademiler için mentorluk platformu
        </span>
        <p className="text-3xl leading-tight font-extrabold">
          Akademin için mentorluk, <span className="text-brand">tek platformda.</span>
        </p>
        <ul className="space-y-3">
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3 text-white/80">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-input bg-white/10">
                <Icon size={16} aria-hidden="true" className="text-brand" />
              </span>
              <span className="pt-1 text-small">{text}</span>
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 border-t border-white/10 pt-5 text-small text-white/60">
          <ShieldCheck size={16} aria-hidden="true" className="shrink-0 text-brand" />
          Yalnızca akademinin davet ettiği kişiler katılabilir.
        </p>
      </div>
    </div>
  )
}

/* ---------- Sahne (yalnızca süs) ---------- */

// Sahne 720×470 sabit tasarlanır, paneldeki boş alana sığacak kadar küçültülür; çok küçük kalırsa gizlenir
const SCENE_WIDTH = 720
const SCENE_HEIGHT = 470
const MIN_SCALE = 0.5
const CARD =
  'absolute rounded-card border border-white/10 bg-white/5 p-4 shadow-xl shadow-black/30 backdrop-blur-sm'
// Müsait saatler: 0 dolu, 1 boş, 2 seçilen saat (Perşembe)
const SLOT_GRID = [
  [1, 0, 1, 1, 0],
  [0, 1, 1, 2, 1],
  [1, 1, 0, 1, 0],
]
const SLOT_CLASS = ['border border-white/10 bg-white/5', 'bg-brand/25', 'bg-brand']

function Scene() {
  const ref = useRef(null)
  const [scale, setScale] = useState(0)

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setScale(Math.min(1, width / SCENE_WIDTH, height / SCENE_HEIGHT))
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="relative mb-10 min-h-0 flex-1">
      <div
        className={`absolute top-1/2 left-1/2 ${scale < MIN_SCALE ? 'invisible' : ''}`}
        style={{
          width: SCENE_WIDTH,
          height: SCENE_HEIGHT,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
      >
        {/* Ortada mentor ve mentee, aralarında bağ */}
        <div className="absolute top-[105px] left-[170px] h-[260px] w-[380px]">
          <svg viewBox="0 0 380 260" fill="none" className="absolute inset-0 size-full">
            <circle cx="200" cy="120" r="125" strokeDasharray="2 6" className="stroke-white/10" />
            <circle cx="200" cy="120" r="175" className="stroke-white/5" />
            <path
              d="M 175 72 Q 222 28 262 74"
              strokeWidth="2"
              strokeLinecap="round"
              className="stroke-brand"
            />
            <circle cx="220" cy="51" r="11" className="fill-brand/20" />
            <circle cx="220" cy="51" r="5" className="fill-brand" />
            <path
              d="M 180 168 Q 212 194 238 156"
              strokeWidth="1.5"
              strokeDasharray="2 5"
              strokeLinecap="round"
              className="stroke-brand/40"
            />
          </svg>
          <div className="absolute top-[56px] left-[66px] flex flex-col items-center gap-2">
            <span className="flex size-32 items-center justify-center rounded-full border border-brand/30 bg-brand/10 shadow-2xl shadow-brand/20">
              <MessagesSquare size={48} strokeWidth={1.5} className="text-brand" />
            </span>
            <span className="text-center text-xs leading-tight">
              <b className="block font-bold text-white/90">Mentor</b>
              <span className="text-white/50">Yol gösterir</span>
            </span>
          </div>
          <div className="absolute top-[74px] left-[224px] flex flex-col items-center gap-2">
            <span className="flex size-[92px] items-center justify-center rounded-full border border-white/15 bg-white/5">
              <GraduationCap size={36} strokeWidth={1.5} className="text-white/90" />
            </span>
            <span className="text-center text-xs leading-tight">
              <b className="block font-bold text-white/90">Mentee</b>
              <span className="text-white/50">Büyür</span>
            </span>
          </div>
        </div>

        {/* Görüşme */}
        <div className={`${CARD} top-[20px] left-[40px] w-60`}>
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-input bg-brand/15">
              <CalendarClock size={16} className="text-brand" />
            </span>
            <span className="leading-tight">
              <b className="block text-small font-bold">Görüşme planlandı</b>
              <span className="text-xs text-white/60">Perşembe · 19:00 – 19:45</span>
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-on-brand">
              <Check size={12} strokeWidth={3} />
              Planlandı
            </span>
            <span className="flex items-center gap-1 text-xs text-white/60">
              <Video size={14} />
              Online
            </span>
          </div>
        </div>

        {/* Müsait saatler */}
        <div className={`${CARD} top-0 right-0 w-52`}>
          <b className="block text-small font-bold">Müsait saatler</b>
          <span className="text-[11px] text-white/50">Bu hafta · Per 19:00 seçildi</span>
          <div className="mt-3 grid grid-cols-5 gap-1.5 text-center text-[10px] text-white/50">
            {['Pzt', 'Sal', 'Çar', 'Per', 'Cum'].map((day) => (
              <span key={day}>{day}</span>
            ))}
            {SLOT_GRID.flat().map((slot, index) => (
              <span key={index} className={`h-5 rounded ${SLOT_CLASS[slot]}`} />
            ))}
          </div>
        </div>

        {/* Hedef ilerlemesi */}
        <div className={`${CARD} bottom-0 left-[60px] w-64`}>
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-input bg-brand/15">
              <Target size={16} className="text-brand" />
            </span>
            <span className="flex-1 leading-tight">
              <b className="block text-small font-bold">Hedef ilerlemesi</b>
              <span className="text-xs whitespace-nowrap text-white/60">
                Portfolyo sitesi · 3 / 4 adım
              </span>
            </span>
            <b className="self-start text-small font-bold text-brand">%75</b>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-white/10">
            <div className="h-full w-3/4 rounded-full bg-brand" />
          </div>
        </div>

        {/* Mentor mesajı */}
        <div className={`${CARD} right-0 bottom-[30px] w-60`}>
          <span className="flex items-center gap-2 text-xs text-white/60">
            <span className="flex size-5 items-center justify-center rounded-full bg-brand/15">
              <Sparkles size={12} className="text-brand" />
            </span>
            Mentorun · şimdi
          </span>
          <p className="mt-2 text-[13px] leading-relaxed text-white/85">
            Portfolyona baktım, ikinci proje çok iyi olmuş. Perşembe üzerinden geçelim.
          </p>
        </div>
      </div>
    </div>
  )
}
