const CURRENT_YEAR = new Date().getFullYear()

/**
 * Alt bilgideki telif ve imza satırı (tanıtım sayfası ve herkese açık sayfalar aynı metni kullanır).
 * Kapsayıcının içine konur; yerleşimi (ortalama, yan yana) kapsayıcı belirler.
 */
export default function SiteCredit() {
  return (
    <>
      <span>© {CURRENT_YEAR} MENTRIA — Tüm hakları saklıdır.</span>
      <span>
        Crafted by{' '}
        <a href="https://4rray.dev/" target="_blank" rel="noopener noreferrer" className="link">
          4rray
          <span className="sr-only"> (yeni sekmede açılır)</span>
        </a>
      </span>
    </>
  )
}
