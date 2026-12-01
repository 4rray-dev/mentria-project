import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { getHomePath } from '../utils/roles.js'

/**
 * Giriş yapılmamışsa /login'e, rol yetkisi yoksa /403'e yönlendirir.
 * roles verilmezse giriş yapmış her kullanıcı geçebilir.
 *
 * <Route element={<ProtectedRoute roles={[ROLES.MENTOR]} />}>...</Route>
 */
export function ProtectedRoute({ roles }) {
  const { currentUser } = useAuth()
  const location = useLocation()

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (roles && !roles.includes(currentUser.role)) {
    return <Navigate to="/403" replace />
  }

  return <Outlet />
}

/**
 * Giriş / kayıt gibi sayfalar için: giriş yapmış kullanıcıyı kendi ana sayfasına gönderir.
 */
export function GuestOnlyRoute() {
  const { currentUser } = useAuth()

  if (currentUser) {
    return <Navigate to={getHomePath(currentUser.role)} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
