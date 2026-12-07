import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout, { PageFallback } from '../layouts/AppLayout.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import Goals from '../pages/Goals.jsx'
import Notifications from '../pages/Notifications.jsx'
import Sessions from '../pages/Sessions.jsx'
import Settings from '../pages/Settings.jsx'
import AcademySettings from '../pages/admin/AcademySettings.jsx'
import AdminDashboard from '../pages/admin/AdminDashboard.jsx'
import Matches from '../pages/admin/Matches.jsx'
import Users from '../pages/admin/Users.jsx'
import ForgotPassword from '../pages/auth/ForgotPassword.jsx'
import Login from '../pages/auth/Login.jsx'
import ResetPassword from '../pages/auth/ResetPassword.jsx'
import Register from '../pages/auth/Register.jsx'
import Forbidden from '../pages/errors/Forbidden.jsx'
import NotFound from '../pages/errors/NotFound.jsx'
import BookSession from '../pages/mentee/BookSession.jsx'
import MenteeDashboard from '../pages/mentee/MenteeDashboard.jsx'
import MentorDetail from '../pages/mentee/MentorDetail.jsx'
import MentorList from '../pages/mentee/MentorList.jsx'
import MyRequests from '../pages/mentee/MyRequests.jsx'
import Onboarding from '../pages/mentee/Onboarding.jsx'
import Availability from '../pages/mentor/Availability.jsx'
import IncomingRequests from '../pages/mentor/IncomingRequests.jsx'
import MentorDashboard from '../pages/mentor/MentorDashboard.jsx'
import EditProfile from '../pages/profile/EditProfile.jsx'
import Profile from '../pages/profile/Profile.jsx'
import Landing from '../pages/public/Landing.jsx'
import Academies from '../pages/superadmin/Academies.jsx'
import AcademyForm from '../pages/superadmin/AcademyForm.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { ROLES } from '../utils/roles.js'
import { GuestOnlyRoute, ProtectedRoute } from './ProtectedRoute.jsx'

// Rota listesi: docs/sayfa-haritasi.md · Bölüm 3 ve 5

const { SUPER_ADMIN, ACADEMY_ADMIN, MENTOR, MENTEE } = ROLES

/* ---------- Sayfa parçaları (code splitting) ---------- */

// Yalnızca ağır sayfalar ayrı parça hâlinde, açıldıklarında iner:
// - Raporlar: grafik kütüphanesi (Recharts) yalnızca burada kullanılır
// - Stil rehberi: geliştirici sayfası, kullanıcıların ihtiyacı yok
// Diğer sayfalar ana dosyada kalır; düşük donanımlı telefonda (4x CPU + Slow 4G) her sayfanın ayrı
// parça olması ek bekleme turu yarattığı için ana içeriğin görünmesini (LCP) geciktiriyordu
// (ölçümler: docs/fe-30-kalite-raporu.md).
const loadReports = () => import('../pages/admin/Reports.jsx')
const Reports = lazy(loadReports)
const StyleGuide = lazy(() => import('../pages/StyleGuide.jsx'))

// Raporları görebilen roller girişten sonra, tarayıcı boştayken Raporlar parçasını önceden indirir;
// böylece uygulama içinden Raporlar'a geçince parça beklenmez
function usePrefetchReports(role) {
  const canSeeReports = role === ACADEMY_ADMIN || role === SUPER_ADMIN
  useEffect(() => {
    if (!canSeeReports) return undefined
    const prefetch = () => loadReports().catch(() => {}) // hata olursa sayfa açılınca yeniden denenir
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 5000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(prefetch, 2000)
    return () => window.clearTimeout(id)
  }, [canSeeReports])
}

/* ---------- Rotalar ---------- */

function AppRoutes() {
  const { role } = useAuth()
  usePrefetchReports(role)

  return (
    // Layout dışındaki parçalar (onboarding, stil rehberi) için; uygulama sayfaları AppLayout'ta bekler
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl p-6">
          <PageFallback />
        </div>
      }
    >
      <Routes>
        {/* Stil rehberi: kendi düzeni var, layout dışında (FE-04) */}
        <Route path="/styleguide" element={<StyleGuide />} />

        {/* Tanıtım sayfası: kendi üst barı ve footer'ı var (FE-23) */}
        <Route path="/" element={<Landing />} />

        {/* Şifre sıfırlama e-postasındaki bağlantı: giriş durumundan bağımsız açılır */}
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Giriş, kayıt, şifremi unuttum: tam ekran, kendi çerçevesi var (features/auth/AuthCard) */}
        <Route element={<GuestOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>

        {/* Herkese açık sayfalar */}
        <Route element={<PublicLayout />}>
          {/* Hata sayfaları (FE-29) */}
          <Route path="/403" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Mentee onboarding: tam ekran, sidebar yok */}
        <Route element={<ProtectedRoute roles={[MENTEE]} />}>
          <Route path="/mentee/onboarding" element={<Onboarding />} />
        </Route>

        {/* Giriş yapmış kullanıcılar: AppLayout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            {/* Mentee */}
            <Route element={<ProtectedRoute roles={[MENTEE]} />}>
              <Route path="/mentee" element={<MenteeDashboard />} />
              <Route path="/mentee/mentors" element={<MentorList />} />
              <Route path="/mentee/mentors/:id" element={<MentorDetail />} />
              <Route path="/mentee/requests" element={<MyRequests />} />
              <Route path="/mentee/book" element={<BookSession />} />
            </Route>

            {/* Mentor */}
            <Route element={<ProtectedRoute roles={[MENTOR]} />}>
              <Route path="/mentor" element={<MentorDashboard />} />
              <Route path="/mentor/requests" element={<IncomingRequests />} />
              <Route path="/mentor/availability" element={<Availability />} />
            </Route>

            {/* Akademi Yöneticisi */}
            <Route element={<ProtectedRoute roles={[ACADEMY_ADMIN]} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<Users />} />
              <Route path="/admin/matches" element={<Matches />} />
              <Route path="/admin/settings" element={<AcademySettings />} />
            </Route>

            {/* Raporlar: Akademi Yöneticisi + Süper Admin */}
            <Route element={<ProtectedRoute roles={[ACADEMY_ADMIN, SUPER_ADMIN]} />}>
              <Route path="/admin/reports" element={<Reports />} />
            </Route>

            {/* Süper Admin */}
            <Route element={<ProtectedRoute roles={[SUPER_ADMIN]} />}>
              <Route path="/superadmin" element={<Academies />} />
              {/* key: yeni ↔ düzenle arasında geçişte form sıfırdan başlar */}
              <Route path="/superadmin/academies/new" element={<AcademyForm key="new" />} />
              <Route path="/superadmin/academies/:id" element={<AcademyForm key="edit" />} />
            </Route>

            {/* Mentor + Mentee */}
            <Route element={<ProtectedRoute roles={[MENTOR, MENTEE]} />}>
              <Route path="/sessions" element={<Sessions />} />
              <Route path="/goals" element={<Goals />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/edit" element={<EditProfile />} />
            </Route>

            {/* Tüm roller */}
            <Route path="/profile/:id" element={<Profile />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}

export default AppRoutes
