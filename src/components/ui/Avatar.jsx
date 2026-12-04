import { useState } from 'react'
import { cn } from '../../utils/cn.js'

const sizes = {
  sm: 'size-8 text-[0.6875rem]',
  md: 'size-10 text-small',
  lg: 'size-14 text-body',
}

// "Ayşe Yılmaz" → "AY", "ilker can" → "İC" (Türkçe büyük harf kuralıyla)
function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toLocaleUpperCase('tr-TR')
}

/** Kullanım: <Avatar name="Ayşe Yılmaz" src={url} size="md" /> · resim yoksa veya açılmazsa baş harfler */
export default function Avatar({ src, name = '', size = 'md', className }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const showImage = Boolean(src) && failedSrc !== src
  const base = cn(
    'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full',
    sizes[size],
    className,
  )

  if (showImage) {
    return (
      <span className={base}>
        <img
          src={src}
          alt={name}
          className="size-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      </span>
    )
  }

  return (
    <span
      role="img"
      aria-label={name || 'Kullanıcı'}
      className={cn(base, 'bg-brand font-bold text-on-brand')}
    >
      <span aria-hidden="true">{getInitials(name)}</span>
    </span>
  )
}
