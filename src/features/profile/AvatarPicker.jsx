import { useRef, useState } from 'react'
import { Avatar, Button } from '../../components/ui'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB
const OUTPUT_SIZE = 256 // px, kare

/**
 * Seçilen resmi ortasından kare kırpıp 256 px WebP'ye küçültür ve data URL döndürür.
 * ⚠️ Mock: dosya depolama Supabase Storage ile gelene kadar küçük resim avatar_url'de tutulur.
 */
async function resizeImage(file) {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = OUTPUT_SIZE
  canvas.height = OUTPUT_SIZE
  canvas
    .getContext('2d')
    .drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      OUTPUT_SIZE,
      OUTPUT_SIZE,
    )
  bitmap.close()
  return canvas.toDataURL('image/webp', 0.85)
}

/**
 * Profil fotoğrafı seçici. value: avatar_url (yoksa null) · onChange(yeniDeğer)
 */
export default function AvatarPicker({ name, value, onChange }) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = '' // aynı dosya tekrar seçilebilsin
    if (!file) return

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Yalnızca JPG, PNG veya WebP resim yükleyebilirsin.')
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('Resim en fazla 5 MB olabilir.')
      return
    }

    setProcessing(true)
    try {
      onChange(await resizeImage(file))
      setError('')
    } catch {
      setError('Resim açılamadı. Başka bir dosya dene.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar src={value} name={name} size="lg" />
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={processing}
            onClick={() => inputRef.current?.click()}
            aria-describedby="avatar-help"
          >
            {value ? 'Fotoğrafı değiştir' : 'Fotoğraf yükle'}
          </Button>
          {value && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setError('')
                onChange(null)
              }}
            >
              Fotoğrafı kaldır
            </Button>
          )}
        </div>
        {error ? (
          <p id="avatar-help" role="alert" className="text-small text-danger">
            {error}
          </p>
        ) : (
          <p id="avatar-help" className="text-small text-muted">
            JPG, PNG veya WebP · en fazla 5 MB
          </p>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={handleFile}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  )
}
