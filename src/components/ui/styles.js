// Form alanlarının (Input, Textarea, Select, DatePicker) ortak görünümü
// Odakta tek kenar + yumuşak hale (dış çerçeve yok; çift çizgi görünmesin)
export const controlBase =
  'w-full rounded-input border bg-surface px-4 text-body text-ink placeholder:text-muted transition-[border-color,box-shadow] duration-150 ease-out outline-none focus:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50'

export const controlBorder = (hasError) =>
  hasError
    ? 'border-danger focus:ring-danger/15'
    : 'border-line hover:border-line-strong focus:border-line-strong focus:ring-ink/10'

export const controlSizes = {
  sm: 'h-9',
  md: 'h-11',
  lg: 'h-13',
}
