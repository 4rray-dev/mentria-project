import { Monitor, Moon, Sun } from 'lucide-react'
import { useId } from 'react'
import { useTheme } from '../../hooks/useTheme.js'
import { cn } from '../../utils/cn.js'

const OPTIONS = [
  { value: 'light', label: 'Açık', icon: <Sun size={18} aria-hidden="true" /> },
  { value: 'dark', label: 'Koyu', icon: <Moon size={18} aria-hidden="true" /> },
  { value: 'system', label: 'Sistem', icon: <Monitor size={18} aria-hidden="true" /> },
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
