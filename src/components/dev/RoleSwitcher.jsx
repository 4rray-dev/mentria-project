import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { DEMO_ACCOUNTS, getDemoPassword } from '../../services/auth.js'
import { cn } from '../../utils/cn.js'
import { ROLE_LABELS, getHomePath } from '../../utils/roles.js'

/**
 * Geliştirme aracı: sağ alt köşeden tek tıkla rol değiştirir.
 * App.jsx'te yalnızca import.meta.env.DEV iken eklenir; production build'e hiç girmez.
 */
function RoleSwitcher() {
  const { role, login, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [pendingRole, setPendingRole] = useState(null)

  if (!import.meta.env.DEV) return null

  const switchTo = async (account) => {
    setPendingRole(account.role)
    try {
      await login({ email: account.email, password: getDemoPassword(account.email) })
      setOpen(false)
      navigate(getHomePath(account.role), { replace: true })
    } catch (error) {
      toast.error(error.message)
    } finally {
      setPendingRole(null)
    }
  }

  const handleLogout = async () => {
    await logout()
    setOpen(false)
    navigate('/login', { replace: true })
  }

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2">
      {open && (
        <div
          id="role-switcher"
          className="w-60 rounded-card border border-line bg-surface p-2 shadow-soft"
        >
          <p className="px-3 pt-1 pb-2 text-small text-muted">Geliştirici · rol değiştir</p>
          <ul>
            {DEMO_ACCOUNTS.map((account) => {
              const isCurrent = account.role === role
              return (
                <li key={account.role}>
                  <button
                    type="button"
                    disabled={isCurrent || pendingRole !== null}
                    onClick={() => switchTo(account)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-input px-3 py-2 text-left focus-ring disabled:cursor-not-allowed',
                      isCurrent ? 'bg-brand font-bold text-on-brand' : 'hover:bg-page',
                    )}
                  >
                    {ROLE_LABELS[account.role]}
                    {pendingRole === account.role && <span className="text-small">…</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          {role && (
            <button
              type="button"
              onClick={handleLogout}
              className="mt-1 w-full rounded-input border-t border-line px-3 py-2 text-left text-danger hover:bg-page focus-ring"
            >
              Çıkış Yap
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="role-switcher"
        className="rounded-full bg-ink px-4 py-2 text-small font-bold text-page shadow-soft focus-ring"
      >
        DEV · {role ? ROLE_LABELS[role] : 'Giriş yok'}
      </button>
    </div>
  )
}

export default RoleSwitcher
