import ErrorLayout from './ErrorLayout.jsx'

/** 403: rolünün erişemediği bir sayfa (ProtectedRoute buraya yönlendirir) */
export default function Forbidden() {
  return (
    <ErrorLayout
      icon="locked"
      code="403"
      title="Bu sayfaya erişim yetkin yok"
      description="Bu sayfa farklı bir rol için. Bir hata olduğunu düşünüyorsan akademi yöneticinle iletişime geç."
    />
  )
}
