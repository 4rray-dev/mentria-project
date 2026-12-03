// Grafiklerin ortak renk ve eksen ayarları. Renkler index.css'teki değişkenlerden gelir (renk kodu yazılmaz).
import { useTheme } from '../../../hooks/useTheme.js'

// Eksenler sessiz: çizgi yok, yazılar soluk
export const AXIS_PROPS = {
  tick: { fill: 'var(--muted)', fontSize: 12 },
  tickLine: false,
  axisLine: false,
}

// Grafik üstündeki sayı etiketleri metin rengiyle yazılır (neon yazı beyaz zemine konmaz)
export const VALUE_LABEL_PROPS = { fill: 'var(--ink)', fontSize: 12, fontWeight: 600 }

// Hareket azaltma tercihi açıksa grafik animasyonları kapalı
export const ANIMATE =
  typeof window === 'undefined' || !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Temaya göre işaret renkleri.
 * Açık temada neon çubuk beyaz zeminde seçilmez; koyu kenarlık ve koyu çizgi kullanılır.
 * Koyu temada neon zaten belirgin.
 */
export function useChartColors() {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === 'dark'
  return {
    bar: 'var(--brand)',
    barOutline: dark ? 'none' : 'var(--ink)',
    line: dark ? 'var(--brand)' : 'var(--ink)',
    dot: 'var(--brand)',
    dotOutline: dark ? 'var(--surface)' : 'var(--ink)',
    grid: 'var(--line)',
  }
}
