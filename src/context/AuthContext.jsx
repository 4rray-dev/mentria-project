import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from '../hooks/useAuth.js'
import { toast } from '../hooks/useToast.js'
import {
  getStoredSession,
  refreshSession,
  signInWithPassword,
  signOut,
  signUp,
  updateSessionAcademy,
  updateSessionUser,
} from '../services/auth.js'

// Oturum: services/auth.js üzerinden localStorage'da ('mentria:session') tutulur.
// İlk açılışta kayıtlı oturum senkron okunur; böylece sayfa yenilenince kullanıcı /login'e düşmez.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(getStoredSession)
  const sessionAcademyId = session?.user.academy_id ?? null

  // Açılışta akademi bilgisi yenilenir: akademi pasifleştirildiyse oturum kapanır (FE-32),
  // düzenlendiyse yeni ad / logo / renk gelir
  useEffect(() => {
    if (!sessionAcademyId) return undefined
    let ignore = false
    refreshSession()
      .then(({ session: next, blocked }) => {
        if (ignore) return
        if (blocked) {
          setSession(null)
          toast.error('Akademin pasif durumda olduğu için oturumun kapatıldı.')
        } else if (next) {
          // Yalnızca akademi bilgisi değişir; kullanıcı nesnesi aynı kalır (sayfalar yeniden yüklenmez)
          setSession((prev) => (prev ? { ...prev, academy: next.academy } : prev))
        }
      })
      .catch(() => {
        // Yenileme başarısızsa kayıtlı oturumla devam edilir
      })
    return () => {
      ignore = true
    }
  }, [sessionAcademyId])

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

  /** updateAcademy(akademi) → Akademi Ayarları kaydedilince logo, renk ve ad hemen güncellenir */
  const updateAcademy = useCallback((academy) => {
    const next = updateSessionAcademy(academy)
    if (next) setSession((prev) => (prev ? { ...prev, academy: next.academy } : prev))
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
      updateAcademy,
    }),
    [session, login, register, logout, updateUser, updateAcademy],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
