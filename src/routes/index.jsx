import { useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import StyleGuide from '../pages/StyleGuide.jsx'
import { Button } from '../components/ui'
import { useAuth } from '../hooks/useAuth.js'
import { toast } from '../hooks/useToast.js'
import { DEMO_ACCOUNTS } from '../services/auth.js'
import { ROLES, ROLE_LABELS, getHomePath } from '../utils/roles.js'
import { GuestOnlyRoute, ProtectedRoute } from './ProtectedRoute.jsx'

// Rota listesi: docs/sayfa-haritasi.md · Bölüm 3 ve 5
// Sayfalar kendi görevlerinde yapılınca ilgili <Placeholder /> gerçek bileşenle değiştirilir.

const { SUPER_ADMIN, ACADEMY_ADMIN, MENTOR, MENTEE } = ROLES

/* ---------- Geçici yer tutucu sayfalar ---------- */

function Placeholder({ title, task }) {
  const { pathname } = useLocation()
  return (
    <section className="space-y-3">
      <h1 className="text-h1">{title}</h1>
      <p className="text-muted">
        Bu sayfa <span className="highlight font-bold">{task}</span> görevinde yapılacak.
      </p>
      <p className="text-small text-muted">
        Rota: <code>{pathname}</code>
      </p>
    </section>
  )
}

function PublicPage({ children }) {
  return <div className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-16">{children}</div>
}

function LandingPlaceholder() {
  return (
    <PublicPage>
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <h1 className="text-5xl font-extrabold">
          <span className="highlight">MENTRIA</span>
        </h1>
        <p className="text-muted">Tanıtım sayfası FE-23 görevinde yapılacak.</p>
        <Link to="/styleguide" className="link">
          Stil rehberine git
        </Link>
      </div>
    </PublicPage>
  )
}

// GEÇİCİ: Asıl giriş formu FE-13'te. Şimdilik demo hesaplarla tek tıkla giriş (AuthContext üzerinden).
function TempLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [pendingRole, setPendingRole] = useState(null)

  const handleSignIn = async (account) => {
    setPendingRole(account.role)
    try {
      await login({ email: account.email, password: account.password })
      navigate(getHomePath(account.role), { replace: true })
    } catch (error) {
      toast.error(error.message)
      setPendingRole(null)
    }
  }

  return (
    <PublicPage>
      <div className="mx-auto max-w-md space-y-6">
        <div className="space-y-2">
          <h1 className="text-h1">Giriş Yap</h1>
          <p className="text-muted">
            Geçici giriş ekranı. Asıl form FE-13 görevinde yapılacak. Demo hesaplardan birini seç
            (şifre: mentria123):
          </p>
        </div>
        <ul className="space-y-3">
          {DEMO_ACCOUNTS.map((account) => (
            <li key={account.role}>
              <Button
                fullWidth
                loading={pendingRole === account.role}
                disabled={pendingRole !== null}
                onClick={() => handleSignIn(account)}
              >
                {ROLE_LABELS[account.role]} olarak giriş yap
              </Button>
              <p className="mt-1 text-center text-small text-muted">{account.email}</p>
            </li>
          ))}
        </ul>
      </div>
    </PublicPage>
  )
}

// Hata sayfalarının son hali FE-29 görevinde yapılacak.
function ErrorPage({ code, message }) {
  const { currentUser: user } = useAuth()
  return (
    <PublicPage>
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-6xl font-extrabold">{code}</p>
        <h1 className="text-h2">{message}</h1>
        <Link
          to={user ? getHomePath(user.role) : '/'}
          className="mt-4 rounded-full bg-brand px-6 py-3 font-bold text-on-brand focus-ring"
        >
          Ana sayfaya dön
        </Link>
      </div>
    </PublicPage>
  )
}

/* ---------- Rotalar ---------- */

function AppRoutes() {
  return (
    <Routes>
      {/* Stil rehberi: kendi düzeni var, layout dışında (FE-04) */}
      <Route path="/styleguide" element={<StyleGuide />} />

      {/* Herkese açık sayfalar */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPlaceholder />} />

        <Route element={<GuestOnlyRoute />}>
          <Route path="/login" element={<TempLogin />} />
          <Route
            path="/register"
            element={
              <PublicPage>
                <Placeholder title="Kayıt Ol" task="FE-13" />
              </PublicPage>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicPage>
                <Placeholder title="Şifremi Unuttum" task="FE-13" />
              </PublicPage>
            }
          />
        </Route>

        <Route
          path="/403"
          element={<ErrorPage code="403" message="Bu sayfaya erişim yetkin yok" />}
        />
        <Route path="*" element={<ErrorPage code="404" message="Sayfa bulunamadı" />} />
      </Route>

      {/* Mentee onboarding: tam ekran, sidebar yok */}
      <Route element={<ProtectedRoute roles={[MENTEE]} />}>
        <Route
          path="/mentee/onboarding"
          element={
            <PublicPage>
              <Placeholder title="Hoş geldin!" task="FE-33" />
            </PublicPage>
          }
        />
      </Route>

      {/* Giriş yapmış kullanıcılar: AppLayout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Mentee */}
          <Route element={<ProtectedRoute roles={[MENTEE]} />}>
            <Route path="/mentee" element={<Placeholder title="Ana Sayfa" task="FE-31" />} />
            <Route
              path="/mentee/mentors"
              element={<Placeholder title="Mentor Bul" task="FE-12" />}
            />
            <Route
              path="/mentee/mentors/:id"
              element={<Placeholder title="Mentor Detayı" task="FE-14" />}
            />
            <Route
              path="/mentee/requests"
              element={<Placeholder title="Taleplerim" task="FE-17" />}
            />
            <Route path="/mentee/book" element={<Placeholder title="Randevu Al" task="FE-21" />} />
          </Route>

          {/* Mentor */}
          <Route element={<ProtectedRoute roles={[MENTOR]} />}>
            <Route path="/mentor" element={<Placeholder title="Ana Sayfa" task="FE-31" />} />
            <Route
              path="/mentor/requests"
              element={<Placeholder title="Gelen Talepler" task="FE-17" />}
            />
            <Route
              path="/mentor/availability"
              element={<Placeholder title="Müsaitliğim" task="FE-19" />}
            />
          </Route>

          {/* Akademi Yöneticisi */}
          <Route element={<ProtectedRoute roles={[ACADEMY_ADMIN]} />}>
            <Route path="/admin" element={<Placeholder title="Akademi Özeti" task="FE-15" />} />
            <Route
              path="/admin/users"
              element={<Placeholder title="Kullanıcılar" task="FE-16" />}
            />
            <Route
              path="/admin/matches"
              element={<Placeholder title="Eşleşmeler" task="FE-20" />}
            />
            <Route
              path="/admin/settings"
              element={<Placeholder title="Akademi Ayarları" task="FE-32" />}
            />
          </Route>

          {/* Raporlar: Akademi Yöneticisi + Süper Admin */}
          <Route element={<ProtectedRoute roles={[ACADEMY_ADMIN, SUPER_ADMIN]} />}>
            <Route path="/admin/reports" element={<Placeholder title="Raporlar" task="FE-22" />} />
          </Route>

          {/* Süper Admin */}
          <Route element={<ProtectedRoute roles={[SUPER_ADMIN]} />}>
            <Route path="/superadmin" element={<Placeholder title="Akademiler" task="FE-32" />} />
            <Route
              path="/superadmin/academies/new"
              element={<Placeholder title="Yeni Akademi" task="FE-32" />}
            />
            <Route
              path="/superadmin/academies/:id"
              element={<Placeholder title="Akademi Düzenle" task="FE-32" />}
            />
          </Route>

          {/* Mentor + Mentee */}
          <Route element={<ProtectedRoute roles={[MENTOR, MENTEE]} />}>
            <Route path="/sessions" element={<Placeholder title="Görüşmelerim" task="FE-24" />} />
            <Route path="/goals" element={<Placeholder title="Hedefler" task="FE-26" />} />
            <Route path="/profile" element={<Placeholder title="Profilim" task="FE-18" />} />
            <Route
              path="/profile/edit"
              element={<Placeholder title="Profili Düzenle" task="FE-18" />}
            />
          </Route>

          {/* Tüm roller */}
          <Route path="/profile/:id" element={<Placeholder title="Profil" task="FE-18" />} />
          <Route path="/notifications" element={<Placeholder title="Bildirimler" task="FE-28" />} />
          <Route path="/settings" element={<Placeholder title="Ayarlar" task="FE-29" />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default AppRoutes
