import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { ProtectedRoute, RoleRoute } from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Browse from './pages/Browse'
import ForEmployers from './pages/ForEmployers'
import ForWorkers from './pages/ForWorkers'
import HowItWorks from './pages/HowItWorks'
import Payments from './pages/Payments'
import WorkerDashboard from './pages/WorkerDashboard'
import EmployerDashboard from './pages/EmployerDashboard'
import Admin from './pages/Admin'
import { AboutPage, ContactPage, PrivacyPage, BlogPage } from './pages/StaticPages'
import ResetPassword from './pages/ResetPassword'
import './App.css'

function DashboardRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/" replace />
  if (user.role === 'worker') return <Navigate to="/worker-dashboard" replace />
  if (user.role === 'employer') return <Navigate to="/employer-dashboard" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return <Navigate to="/" replace />
}

const DASHBOARD_PATHS = ['/worker-dashboard', '/employer-dashboard', '/admin']

function AppLayout() {
  const location = useLocation()
  const isDashboard = DASHBOARD_PATHS.some(p => location.pathname.startsWith(p))

  return (
    <>
      {!isDashboard && <Navbar />}
      <Routes>
        {/* PUBLIC */}
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/employers" element={<ForEmployers />} />
        <Route path="/workers" element={<ForWorkers />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* DASHBOARD REDIRECT */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />

        {/* PROTECTED */}
        <Route path="/worker-dashboard" element={<RoleRoute role="worker"><WorkerDashboard /></RoleRoute>} />
        <Route path="/employer-dashboard" element={<RoleRoute role="employer"><EmployerDashboard /></RoleRoute>} />
        <Route path="/admin" element={<RoleRoute role="admin"><Admin /></RoleRoute>} />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isDashboard && <Footer />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppLayout />
    </BrowserRouter>
  )
}
