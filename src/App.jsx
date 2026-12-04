import { BrowserRouter } from 'react-router-dom'
import RoleSwitcher from './components/dev/RoleSwitcher.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import AppRoutes from './routes/index.jsx'

// Tüm rotalar src/routes/index.jsx içinde (/styleguide dahil)
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        {/* Rol değiştirici yalnızca geliştirme modunda; production build'e girmez */}
        {import.meta.env.DEV && <RoleSwitcher />}
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
