import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from '../hooks/useAuth.js'
import {
  getStoredSession,
  signInWithPassword,
  signOut,
  signUp,
  updateSessionUser,
} from '../services/auth.js'

// Oturum: services/auth.js üzerinden localStorage'da ('mentria:session') tutulur.
// İlk açılışta kayıtlı oturum senkron okunur; böylece sayfa yenilenince kullanıcı /login'e düşmez.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(getStoredSession)

  /** login({ email, password }) → kullanıcı profili. Hatalıysa Türkçe mesajlı Error fırlatır. */
  const login = useCallback(async (credentials) => {
    const next = await signInWithPassword(credentials)
    setSession(next)
    return next.user
  }, [])

  /** register({ code, first_name, last_name, email, password }) → kullanıcı profili */
  const register = useCallback(async (data) => {
    const next = await signUp(data)
    setSession(next)
    return next.user
  }, [])

  /** updateUser(profil) → profil kaydedilince üst bardaki ad ve fotoğraf hemen güncellenir */
  const updateUser = useCallback((user) => {
    const next = updateSessionUser(user)
    if (next) setSession(next)
  }, [])

  const logout = useCallback(async () => {
    await signOut()
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({
      currentUser: session?.user ?? null,
      role: session?.user.role ?? null,
      academyId: session?.user.academy_id ?? null,
      academy: session?.academy ?? null,
      isAuthenticated: Boolean(session),
      login,
      register,
      logout,
      updateUser,
    }),
    [session, login, register, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
