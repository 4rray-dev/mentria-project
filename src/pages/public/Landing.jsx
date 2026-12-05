import DemoForm from '../../features/landing/DemoForm.jsx'
import Hero from '../../features/landing/Hero.jsx'
import { Faq, Features, HowItWorks } from '../../features/landing/InfoSections.jsx'
import LandingFooter from '../../features/landing/LandingFooter.jsx'
import LandingHeader from '../../features/landing/LandingHeader.jsx'
import ReportPreview from '../../features/landing/ReportPreview.jsx'

/**
 * Tanıtım sayfası (/): akademilere MENTRIA'yı anlatır.
 * Kendi üst barı ve footer'ı olduğu için PublicLayout dışında çizilir.
 */
export default function Landing() {
  return (
    <div className="min-h-screen bg-page text-ink">
      {/* Klavye kullanıcıları için: üst bardaki bağlantıları atlayıp içeriğe geçer */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-on-brand"
      >
        İçeriğe geç
      </a>
      <LandingHeader />
      <main id="main">
        <Hero />
        <HowItWorks />
        <Features />
        <ReportPreview />
        <Faq />
        <DemoForm />
      </main>
      <LandingFooter />
    </div>
  )
}
