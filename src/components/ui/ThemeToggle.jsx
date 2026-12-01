import { useId } from 'react'
import { useTheme } from '../../hooks/useTheme.js'
import { cn } from '../../utils/cn.js'

function Icon({ children }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

const SunIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </Icon>
)

const MoonIcon = () => (
  <Icon>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </Icon>
)

const MonitorIcon = () => (
  <Icon>
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </Icon>
)

const OPTIONS = [
  { value: 'light', label: 'Açık', icon: <SunIcon /> },
  { value: 'dark', label: 'Koyu', icon: <MoonIcon /> },
  { value: 'system', label: 'Sistem', icon: <MonitorIcon /> },
]

/**
 * Açık / Koyu / Sistem seçici. Ok tuşlarıyla seçenekler arasında gezilir.
 * Kullanım: <ThemeToggle /> · yazılarla: <ThemeToggle showLabels />
 */
export default function ThemeToggle({ showLabels = false, className }) {
  const { theme, setTheme } = useTheme()
  const name = useId()

  return (
    <fieldset
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-line bg-page p-1',
        className,
      )}
    >
      <legend className="sr-only">Tema</legend>
      {OPTIONS.map((option) => (
        <label key={option.value} title={option.label} className="relative">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={theme === option.value}
            onChange={() => setTheme(option.value)}
            className="peer sr-only"
          />
          <span
            className={cn(
              'flex h-8 cursor-pointer items-center gap-1.5 rounded-full text-muted transition-colors hover:text-ink',
              'peer-checked:bg-brand peer-checked:text-on-brand',
              'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
              showLabels ? 'px-3' : 'w-8 justify-center',
            )}
          >
            {option.icon}
            <span className={showLabels ? 'text-small' : 'sr-only'}>{option.label}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
