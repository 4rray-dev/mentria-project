import { createContext, useContext } from 'react'

// Oturum bilgisi: AuthProvider (src/context/AuthContext.jsx) tarafından doldurulur.
export const AuthContext = createContext(null)

/**
 * Kullanım: const { currentUser, role, academyId, login, logout, register } = useAuth()
 * currentUser: giriş yapan kullanıcının profili (yoksa null)
 * role: ROLES sabitlerinden biri (src/utils/roles.js)
 * academy: { id, name } — üst barda akademi adı için
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth, AuthProvider içinde kullanılmalı.')
  }
  return context
}
