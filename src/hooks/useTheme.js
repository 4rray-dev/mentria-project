import { createContext, useContext } from 'react'

// Tema bilgisi: ThemeProvider (src/context/ThemeContext.jsx) tarafından doldurulur.
export const ThemeContext = createContext(null)

/**
 * Kullanım: const { theme, resolvedTheme, setTheme } = useTheme()
 * theme: kullanıcının seçimi ('light' | 'dark' | 'system')
 * resolvedTheme: ekranda uygulanan tema ('light' | 'dark')
 */
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme, ThemeProvider içinde kullanılmalı.')
  }
  return context
}
