/** Formun tamamıyla ilgili hata (ör. "E-posta veya şifre hatalı.") — ekran okuyucu hemen okur. */
export default function FormAlert({ children }) {
  if (!children) return null
  return (
    <p role="alert" className="rounded-input border border-danger bg-danger/10 px-4 py-3 text-ink">
      {children}
    </p>
  )
}
