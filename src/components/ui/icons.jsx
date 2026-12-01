// Küçük arayüz ikonları: Lucide React (FE-11). Yalnızca kullanılan ikonlar import edilir.
// Eski adlar korunuyor (CloseIcon, SearchIcon...); bu ikonları kullanan bileşenler değişmeden çalışır.
// Yeni bir ikon gerekiyorsa doğrudan lucide-react'ten import edilebilir: import { Bell } from 'lucide-react'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Search,
  X,
} from 'lucide-react'

export function CloseIcon({ size = 18, ...props }) {
  return <X size={size} aria-hidden="true" {...props} />
}

export function ChevronDownIcon({ size = 18, ...props }) {
  return <ChevronDown size={size} aria-hidden="true" {...props} />
}

export function ChevronLeftIcon({ size = 18, ...props }) {
  return <ChevronLeft size={size} aria-hidden="true" {...props} />
}

export function ChevronRightIcon({ size = 18, ...props }) {
  return <ChevronRight size={size} aria-hidden="true" {...props} />
}

export function SearchIcon({ size = 18, ...props }) {
  return <Search size={size} aria-hidden="true" {...props} />
}

// direction: 'asc' | 'desc' | null (sıralanmamış)
export function SortIcon({ direction, size = 14, ...props }) {
  const Icon = direction === 'asc' ? ChevronUp : direction === 'desc' ? ChevronDown : ChevronsUpDown
  return <Icon size={size} aria-hidden="true" {...props} />
}
