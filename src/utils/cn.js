// Tailwind sınıflarını birleştirir; false, null ve undefined değerleri atlar.
// Örnek: cn('px-4', isActive && 'bg-brand', className)
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
