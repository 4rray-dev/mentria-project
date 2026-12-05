import { Button } from '../../components/ui'
import ErrorLayout from './ErrorLayout.jsx'

/** Genel hata: bir bileşen çöktüğünde ErrorBoundary bunu gösterir (beyaz ekran yerine) */
export default function ErrorFallback({ onRetry }) {
  return (
    <ErrorLayout
      icon="light-bulb"
      title="Bir şeyler ters gitti"
      description="Bu bölüm yüklenirken beklenmedik bir hata oluştu. Tekrar deneyebilir ya da ana sayfaya dönebilirsin."
      actions={
        onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            Tekrar dene
          </Button>
        )
      }
    />
  )
}
