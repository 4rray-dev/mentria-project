import { useEffect } from 'react'
import { useTheme } from '../../hooks/useTheme.js'
import { isHexColor, isReadableOnDark, onBrandColor } from './academyBranding.js'

const BRAND_PROPERTIES = ['--brand', '--on-brand', '--link']

/**
 * Akademinin ana rengini uygulamaya uygular (FE-32). index.css'teki --brand değişkeni
 * sayfanın kök öğesinde ezilir; böylece butonlar, menü, etiketler ve grafikler akademi renginde olur.
 * - Yazı rengi (--on-brand) zemine göre siyah / beyaz seçilir.
 * - Koyu temada linkler marka renginde; renk koyu zeminde okunmuyorsa normal yazı rengine döner.
 * color: '#rrggbb' ya da null (null → varsayılan MENTRIA rengi)
 */
export function useAcademyBranding(color) {
  const { resolvedTheme } = useTheme()
  const brand = isHexColor(color) ? color : null

  useEffect(() => {
    if (!brand) return undefined
    const root = document.documentElement
    root.style.setProperty('--brand', brand)
    root.style.setProperty('--on-brand', onBrandColor(brand))
    if (resolvedTheme === 'dark' && !isReadableOnDark(brand)) {
      root.style.setProperty('--link', 'var(--ink)')
    }
    return () => BRAND_PROPERTIES.forEach((property) => root.style.removeProperty(property))
  }, [brand, resolvedTheme])
}
