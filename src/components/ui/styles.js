// Form alanlarının (Input, Textarea, Select, DatePicker) ortak görünümü
export const controlBase =
  'w-full rounded-input border bg-surface px-4 text-body text-ink placeholder:text-muted transition-colors focus-ring disabled:cursor-not-allowed disabled:opacity-50'

export const controlBorder = (hasError) =>
  hasError ? 'border-danger' : 'border-line hover:border-muted focus:border-ink'

export const controlSizes = {
  sm: 'h-9',
  md: 'h-11',
  lg: 'h-13',
}
