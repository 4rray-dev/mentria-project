import {
  AlarmClock,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ChartColumn,
  CircleCheck,
  Compass,
  GraduationCap,
  Hand,
  Handshake,
  Hourglass,
  Laptop,
  Lightbulb,
  Lock,
  Mail,
  MessageCircle,
  NotebookPen,
  PartyPopper,
  Rocket,
  Search,
  Settings,
  Sparkles,
  Sprout,
  Star,
  Target,
  TrendingUp,
  Trophy,
  UserRound,
  UserStar,
} from 'lucide-react'
import { cn } from '../../utils/cn.js'

// Tasarım dili: 3D illüstrasyon ve emoji kullanılmaz. Eski 3D ikon adları Lucide çizgi ikonlarına
// eşlenir; böylece bileşeni kullanan sayfalar değişmeden yeni görünüme geçer. Liste: docs/ikon-listesi.md
const ICONS = {
  'alarm-clock': AlarmClock,
  'bar-chart': ChartColumn,
  bell: Bell,
  books: BookOpen,
  building: Building2,
  bullseye: Target,
  calendar: CalendarDays,
  'chart-increasing': TrendingUp,
  'check-mark': CircleCheck,
  compass: Compass,
  envelope: Mail,
  gear: Settings,
  'graduation-cap': GraduationCap,
  handshake: Handshake,
  hourglass: Hourglass,
  laptop: Laptop,
  'light-bulb': Lightbulb,
  locked: Lock,
  'magnifying-glass': Search,
  memo: NotebookPen,
  mentee: UserRound,
  mentor: UserStar,
  'party-popper': PartyPopper,
  rocket: Rocket,
  seedling: Sprout,
  sparkles: Sparkles,
  'speech-balloon': MessageCircle,
  star: Star,
  trophy: Trophy,
  'waving-hand': Hand,
}

// Bu boyutun altındaki ikonlar (yazı içi, etiket) kutusuz, düz çizgi ikon olarak çizilir
const MIN_BOX_SIZE = 28
// Küçük kutular kontrol köşesinde, büyükler kart köşesinde
const LARGE_BOX_SIZE = 56

/**
 * Kullanım: <Icon3D name="calendar" size={48} alt="" />
 *
 * Açık limon kutu (bg-brand-soft) içinde koyu limon çizgi ikon; koyu temada kutu koyulaşır, ikon limon olur.
 * name: docs/ikon-listesi.md'deki adlardan biri
 * size: kutunun ekrandaki boyutu (px) — ZORUNLU; 28 px'ten küçükse kutusuz ikon
 * alt: anlam taşıyorsa açıklama ("Hedef tamamlandı"), süsse boş metin ("")
 * (Eski 3D ikonlardan kalan loading prop'u kabul edilir, etkisi yoktur.)
 */
export default function Icon3D({ name, size, alt, className }) {
  const Icon = ICONS[name]

  if (import.meta.env.DEV) {
    if (!Icon) console.warn(`Icon3D: "${name}" adında ikon yok. Liste: docs/ikon-listesi.md`)
    if (!size) console.warn(`Icon3D: "${name}" için size zorunlu (sayfa kaymasını önler).`)
    if (alt === undefined) console.warn(`Icon3D: "${name}" için alt zorunlu (süsse alt="").`)
  }

  if (!Icon) return null

  const label = alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true }

  if (size < MIN_BOX_SIZE) {
    return (
      <Icon
        size={size}
        strokeWidth={1.75}
        {...label}
        className={cn('inline-block shrink-0 text-brand-ink', className)}
      />
    )
  }

  return (
    <span
      {...label}
      style={{ width: size, height: size }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-brand-soft text-brand-ink',
        size >= LARGE_BOX_SIZE ? 'rounded-card' : 'rounded-input',
        className,
      )}
    >
      <Icon size={Math.round(size * 0.5)} strokeWidth={1.75} aria-hidden="true" />
    </span>
  )
}
