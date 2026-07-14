import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Shows a loading spinner while auth state is being checked
function LoadingScreen() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100vh', background: '#F4F6FB', gap: 16
    }}>
      <div style={{
        width: 48, height: 48, border: '4px solid #EEF2FF',
        borderTop: '4px solid #4F46E5', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', color: '#666', fontSize: 14 }}>
        Loading Stavera...
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

// Generic protected route — just needs to be logged in
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />

  if (!user) {
    // Save where they were trying to go so we can redirect after login
    return <Navigate to="/" state={{ from: location, authRequired: true }} replace />
  }

  return children
}

// Role-specific protected route
export function RoleRoute({ children, role }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />

  if (!user) {
    return <Navigate to="/" state={{ from: location, authRequired: true }} replace />
  }

  // Wrong role — redirect to their own dashboard
  if (user.role !== role) {
    if (user.role === 'worker') return <Navigate to="/worker-dashboard" replace />
    if (user.role === 'employer') return <Navigate to="/employer-dashboard" replace />
    if (user.role === 'admin') return <Navigate to="/admin" replace />
    return <Navigate to="/" replace />
  }

  return children
}
