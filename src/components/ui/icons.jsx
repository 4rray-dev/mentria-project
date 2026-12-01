// Küçük arayüz ikonları (FE-11'de Lucide ile değiştirilecek)
function Svg({ size = 18, className, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  )
}

export function CloseIcon(props) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  )
}

export function ChevronDownIcon(props) {
  return (
    <Svg {...props}>
      <path d="M6 9l6 6 6-6" />
    </Svg>
  )
}

export function ChevronLeftIcon(props) {
  return (
    <Svg {...props}>
      <path d="M15 18l-6-6 6-6" />
    </Svg>
  )
}

export function ChevronRightIcon(props) {
  return (
    <Svg {...props}>
      <path d="M9 18l6-6-6-6" />
    </Svg>
  )
}

export function SearchIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </Svg>
  )
}

// direction: 'asc' | 'desc' | null (sıralanmamış)
export function SortIcon({ direction, ...props }) {
  return (
    <Svg size={14} {...props}>
      <path d="M8 9l4-4 4 4" opacity={direction === 'desc' ? 0.3 : 1} />
      <path d="M16 15l-4 4-4-4" opacity={direction === 'asc' ? 0.3 : 1} />
    </Svg>
  )
}
