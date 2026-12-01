import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { ThemeContext } from '../hooks/useTheme.js'
import { readJSON, writeJSON } from '../utils/storage.js'

// localStorage anahtarı: 'mentria:theme' (önek storage.js'ten gelir).
// index.html'deki başlangıç script'i de aynı anahtarı okur; değiştirirsen ikisini birlikte değiştir.
const STORAGE_KEY = 'theme'
const THEMES = ['light', 'dark', 'system']
const DARK_QUERY = '(prefers-color-scheme: dark)'

function readStoredTheme() {
  const stored = readJSON(STORAGE_KEY)
  return THEMES.includes(stored) ? stored : 'system'
}

// Cihaz temasını dinler: kullanıcı işletim sisteminde temayı değiştirince anında haber verir.
function subscribeToSystemTheme(onChange) {
  const media = window.matchMedia(DARK_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function getSystemPrefersDark() {
  return window.matchMedia(DARK_QUERY).matches
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme)
  const systemPrefersDark = useSyncExternalStore(subscribeToSystemTheme, getSystemPrefersDark)

  const resolvedTheme = theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : theme

  // Seçilen temayı <html> etiketine uygula (Tailwind'in dark: sınıfları buna bakar)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
  }, [resolvedTheme])

  const setTheme = useCallback((next) => {
    if (!THEMES.includes(next)) return
    setThemeState(next)
    writeJSON(STORAGE_KEY, next)
  }, [])

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export default ThemeProvider
