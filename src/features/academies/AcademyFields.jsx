import { useRef, useState } from 'react'
import { Button, Input } from '../../components/ui'
import {
  ACADEMY_FIELD_IDS,
  DEFAULT_BRAND_COLOR,
  LOGO_TYPES,
  MAX_ACADEMY_NAME_LENGTH,
  MAX_LOGO_FILE_SIZE,
  MAX_MENTEES_LIMIT,
  isHexColor,
  onBrandColor,
  resizeLogo,
} from './academyBranding.js'

function LogoPicker({ name, value, onChange }) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = '' // aynı dosya tekrar seçilebilsin
    if (!file) return

    if (!LOGO_TYPES.includes(file.type)) {
      setError('Yalnızca PNG, JPG, WebP veya SVG yükleyebilirsin.')
      return
    }
    if (file.size > MAX_LOGO_FILE_SIZE) {
      setError('Logo en fazla 2 MB olabilir.')
      return
    }

    setProcessing(true)
    try {
      onChange(await resizeLogo(file))
      setError('')
    } catch {
      setError('Logo açılamadı. Başka bir dosya dene.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-small text-ink">Logo</p>
      <div className="flex flex-wrap items-center gap-4">
        <LogoMark name={name} logoUrl={value} size="lg" />
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              loading={processing}
              onClick={() => inputRef.current?.click()}
              aria-describedby="academy-logo-help"
            >
              {value ? 'Logoyu değiştir' : 'Logo yükle'}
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
                Logoyu kaldır
              </Button>
            )}
          </div>
          {error ? (
            <p id="academy-logo-help" role="alert" className="text-small text-danger">
              {error}
            </p>
          ) : (
            <p id="academy-logo-help" className="text-small text-muted">
              PNG, JPG, WebP veya SVG · en fazla 2 MB · kare logo en iyi sonucu verir
            </p>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={LOGO_TYPES.join(',')}
        onChange={handleFile}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  )
}

const LOGO_SIZES = { sm: 'size-9 text-body', md: 'size-12 text-h3', lg: 'size-16 text-h2' }

/**
 * Akademi logosu; logo yoksa adın baş harfi (akademi renginde kare).
 * color verilirse o renk kullanılır (önizleme), verilmezse sayfadaki marka rengi.
 */
export function LogoMark({ name, logoUrl, color, size = 'md' }) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt=""
        className={`${LOGO_SIZES[size]} shrink-0 rounded-input border border-line bg-surface object-contain`}
      />
    )
  }
  const style = color ? { backgroundColor: color, color: onBrandColor(color) } : undefined
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`${LOGO_SIZES[size]} flex shrink-0 items-center justify-center rounded-input bg-brand font-extrabold text-on-brand`}
    >
      {(name?.trim()?.[0] ?? 'A').toLocaleUpperCase('tr')}
    </span>
  )
}

// Seçilen rengin arayüzde nasıl görüneceği: menü, buton, etiket ve link örneği
function BrandPreview({ name, logoUrl, color }) {
  const brand = isHexColor(color) ? color : DEFAULT_BRAND_COLOR
  const text = onBrandColor(brand)

  return (
    <div className="space-y-4 self-start rounded-card border border-line bg-page p-6">
      <p className="text-small text-muted">Önizleme</p>
      <div className="flex items-center gap-3">
        <LogoMark name={name} logoUrl={logoUrl} color={brand} />
        <span className="truncate font-bold">{name.trim() || 'Akademi adı'}</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span
          className="rounded-full px-4 py-2 font-bold"
          style={{ backgroundColor: brand, color: text }}
        >
          Ana Sayfa
        </span>
        <span
          className="inline-flex h-9 items-center rounded-full px-4 text-small font-bold"
          style={{ backgroundColor: brand, color: text }}
        >
          Örnek buton
        </span>
        <span
          className="underline decoration-[3px] underline-offset-4"
          style={{ textDecorationColor: brand }}
        >
          Örnek link
        </span>
      </div>
      <p className="text-small text-muted">
        Yazı rengi (siyah / beyaz) okunurluğa göre otomatik seçilir.
      </p>
    </div>
  )
}

/**
 * Akademi formunun ortak alanları: logo, ad, ana renk, mentor varsayılan kontenjanı + önizleme.
 * Süper admin (yeni / düzenle) ve akademi yöneticisi (Akademi Ayarları) aynı alanları kullanır.
 * values: toAcademyFormValues() · errors: validateAcademyForm() · onChange(alan, değer)
 */
export default function AcademyFields({ values, errors, onChange }) {
  const pickerColor = isHexColor(values.primaryColor) ? values.primaryColor : DEFAULT_BRAND_COLOR

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
      <div className="space-y-5">
        <LogoPicker
          name={values.name}
          value={values.logoUrl}
          onChange={(logoUrl) => onChange('logoUrl', logoUrl)}
        />

        <Input
          id={ACADEMY_FIELD_IDS.name}
          label="Akademi adı"
          required
          maxLength={MAX_ACADEMY_NAME_LENGTH}
          value={values.name}
          error={errors.name}
          onChange={(event) => onChange('name', event.target.value)}
        />

        <div className="space-y-2">
          <Input
            id={ACADEMY_FIELD_IDS.primaryColor}
            label="Ana renk"
            required
            maxLength={7}
            spellCheck={false}
            value={values.primaryColor}
            error={errors.primaryColor}
            hint="Menü, butonlar ve vurgular bu renkte görünür (ör. #c6f432)."
            onChange={(event) => onChange('primaryColor', event.target.value.trim())}
          />
          <label className="inline-flex cursor-pointer items-center gap-3 text-small">
            <input
              type="color"
              value={pickerColor}
              onChange={(event) => onChange('primaryColor', event.target.value)}
              className="h-9 w-12 cursor-pointer rounded-input border border-line bg-surface p-1 focus-ring"
            />
            Paletten seç
          </label>
        </div>

        <Input
          id={ACADEMY_FIELD_IDS.defaultMaxMentees}
          label="Mentor varsayılan kontenjanı"
          required
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_MENTEES_LIMIT}
          value={values.defaultMaxMentees}
          error={errors.defaultMaxMentees}
          hint="Profilini ilk kez dolduran mentorun kapasite alanına bu sayı gelir; mentor değiştirebilir."
          onChange={(event) => onChange('defaultMaxMentees', event.target.value)}
        />
      </div>

      <BrandPreview name={values.name} logoUrl={values.logoUrl} color={values.primaryColor} />
    </div>
  )
}
