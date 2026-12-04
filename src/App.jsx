import { BrowserRouter, useLocation } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import RoleSwitcher from './components/dev/RoleSwitcher.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import AppRoutes from './routes/index.jsx'

// Bir sayfa çökerse beyaz ekran yerine genel hata sayfası; başka adrese geçince sıfırlanır (FE-29)
function SafeRoutes() {
  const { pathname } = useLocation()
  return (
    <ErrorBoundary resetKey={pathname}>
      <AppRoutes />
    </ErrorBoundary>
  )
}

// Tüm rotalar src/routes/index.jsx içinde (/styleguide dahil)
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SafeRoutes />
        {/* Rol değiştirici yalnızca geliştirme modunda; production build'e girmez */}
        {import.meta.env.DEV && <RoleSwitcher />}
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
