import { Route, Routes, useLocation } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import AcademySettings from '../pages/admin/AcademySettings.jsx'
import AdminDashboard from '../pages/admin/AdminDashboard.jsx'
import Matches from '../pages/admin/Matches.jsx'
import Reports from '../pages/admin/Reports.jsx'
import Users from '../pages/admin/Users.jsx'
import StyleGuide from '../pages/StyleGuide.jsx'
import ForgotPassword from '../pages/auth/ForgotPassword.jsx'
import Login from '../pages/auth/Login.jsx'
import Register from '../pages/auth/Register.jsx'
import BookSession from '../pages/mentee/BookSession.jsx'
import MenteeDashboard from '../pages/mentee/MenteeDashboard.jsx'
import MentorDetail from '../pages/mentee/MentorDetail.jsx'
import MentorList from '../pages/mentee/MentorList.jsx'
import MyRequests from '../pages/mentee/MyRequests.jsx'
import Availability from '../pages/mentor/Availability.jsx'
import IncomingRequests from '../pages/mentor/IncomingRequests.jsx'
import MentorDashboard from '../pages/mentor/MentorDashboard.jsx'
import EditProfile from '../pages/profile/EditProfile.jsx'
import Profile from '../pages/profile/Profile.jsx'
import Landing from '../pages/public/Landing.jsx'
import Forbidden from '../pages/errors/Forbidden.jsx'
import NotFound from '../pages/errors/NotFound.jsx'
import Goals from '../pages/Goals.jsx'
import Notifications from '../pages/Notifications.jsx'
import Sessions from '../pages/Sessions.jsx'
import Settings from '../pages/Settings.jsx'
import AcademyForm from '../pages/superadmin/AcademyForm.jsx'
import Academies from '../pages/superadmin/Academies.jsx'
import { ROLES } from '../utils/roles.js'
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

/* ---------- Rotalar ---------- */

function AppRoutes() {
  return (
    <Routes>
      {/* Stil rehberi: kendi düzeni var, layout dışında (FE-04) */}
      <Route path="/styleguide" element={<StyleGuide />} />

      {/* Tanıtım sayfası: kendi üst barı ve footer'ı var (FE-23) */}
      <Route path="/" element={<Landing />} />

      {/* Herkese açık sayfalar */}
      <Route element={<PublicLayout />}>
        <Route element={<GuestOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>

        {/* Hata sayfaları (FE-29) */}
        <Route path="/403" element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />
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
            <Route
              path="/admin/settings"
              element={<Placeholder title="Akademi Ayarları" task="FE-32" />}
            />
          </Route>

          {/* Raporlar: Akademi Yöneticisi + Süper Admin */}
          <Route element={<ProtectedRoute roles={[ACADEMY_ADMIN, SUPER_ADMIN]} />}>
            <Route path="/admin/reports" element={<Reports />} />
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
  )
}

export default AppRoutes
