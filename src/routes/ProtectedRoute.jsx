import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useTempSession } from '../hooks/useTempSession.js'
import { getHomePath } from '../utils/roles.js'

/**
 * Giriş yapılmamışsa /login'e, rol yetkisi yoksa /403'e yönlendirir.
 * roles verilmezse giriş yapmış her kullanıcı geçebilir.
 *
 * <Route element={<ProtectedRoute roles={[ROLES.MENTOR]} />}>...</Route>
 */
export function ProtectedRoute({ roles }) {
  const { user } = useTempSession()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/403" replace />
  }

  return <Outlet />
}

/**
 * Giriş / kayıt gibi sayfalar için: giriş yapmış kullanıcıyı kendi ana sayfasına gönderir.
 */
export function GuestOnlyRoute() {
  const { user } = useTempSession()

  if (user) {
    return <Navigate to={getHomePath(user.role)} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
