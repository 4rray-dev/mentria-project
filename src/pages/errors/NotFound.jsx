import { useLocation } from 'react-router-dom'
import ErrorLayout from './ErrorLayout.jsx'

/** 404: tanımsız adres */
export default function NotFound() {
  const { pathname } = useLocation()
  return (
    <ErrorLayout
      icon="magnifying-glass"
      code="404"
      title="Sayfa bulunamadı"
      description={
        <>
          <code className="rounded bg-line px-1.5 py-0.5 text-small break-all text-ink">
            {pathname}
          </code>{' '}
          adresinde bir sayfa yok. Adresi kontrol edebilir ya da ana sayfaya dönebilirsin.
        </>
      }
    />
  )
}
