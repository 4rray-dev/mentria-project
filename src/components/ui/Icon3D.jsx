import { cn } from '../../utils/cn.js'

// 3D ikonlar: Microsoft Fluent Emoji 3D (MIT) · liste ve kullanım yerleri: docs/ikon-listesi.md
// Her ikonun iki dosyası var: ad.webp (64px) ve ad@2x.webp (128px).
// ?no-inline: küçük dosyalar JS paketine gömülmesin, ayrı dosya olarak yalnızca gerektiğinde insin.
const files = import.meta.glob('../../assets/icons3d/*.webp', {
  eager: true,
  query: '?no-inline',
  import: 'default',
})

// { rocket: { x1: '/assets/rocket.webp', x2: '/assets/rocket@2x.webp' }, ... }
const ICONS = {}
for (const [path, url] of Object.entries(files)) {
  const fileName = path.split('/').pop().replace('.webp', '')
  const [name, density] = fileName.split('@')
  ICONS[name] ??= {}
  ICONS[name][density === '2x' ? 'x2' : 'x1'] = url
}

/**
 * Kullanım: <Icon3D name="rocket" size={48} alt="" />
 *
 * name: docs/ikon-listesi.md'deki adlardan biri
 * size: ekrandaki boyut (px) — ZORUNLU; genişlik/yükseklik baştan bilindiği için sayfa kaymaz
 * alt: anlam taşıyorsa açıklama ("Hedef tamamlandı"), süsse boş metin ("")
 * loading: varsayılan 'lazy'; ilk ekranda görünen büyük ikonlarda 'eager' verilebilir
 */
export default function Icon3D({ name, size, alt, loading = 'lazy', className }) {
  const icon = ICONS[name]

  if (import.meta.env.DEV) {
    if (!icon) console.warn(`Icon3D: "${name}" adında ikon yok. Liste: docs/ikon-listesi.md`)
    if (!size) console.warn(`Icon3D: "${name}" için size zorunlu (sayfa kaymasını önler).`)
    if (alt === undefined) console.warn(`Icon3D: "${name}" için alt zorunlu (süsse alt="").`)
  }

  if (!icon) return null

  return (
    <img
      src={icon.x1}
      srcSet={icon.x2 ? `${icon.x1} 64w, ${icon.x2} 128w` : undefined}
      sizes={`${size}px`}
      width={size}
      height={size}
      alt={alt ?? ''}
      loading={loading}
      decoding="async"
      draggable={false}
      className={cn('inline-block shrink-0 select-none', className)}
    />
  )
}
