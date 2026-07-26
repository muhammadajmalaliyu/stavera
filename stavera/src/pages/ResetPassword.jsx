import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './ResetPassword.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()
  const { login } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const handleReset = async () => {
    setError('')
    if (!password || password.length < 6) { setError('Password must be at least 6 characters.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }

    setLoading(true)
    try {
      const res = await fetch(`${API}/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })
      const data = await res.json()
      if (data.success) {
        // Log them in automatically
        if (data.token) {
          localStorage.setItem('stavera_token', data.token)
        }
        setDone(true)
        setTimeout(() => navigate('/dashboard'), 2500)
      } else {
        setError(data.message || 'Reset failed. The link may have expired.')
      }
    } catch {
      setError('Connection error. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div className="rp-page">
      <div className="rp-card">
        <Link to="/" className="rp-logo">
          <div className="rp-logo-mark">S</div>
          <span>Stav<span>era</span></span>
        </Link>

        {done ? (
          <div className="rp-success">
            <div className="rp-success-icon">✅</div>
            <h2>Password Reset!</h2>
            <p>Your password has been updated. Redirecting you to your dashboard...</p>
          </div>
        ) : (
          <>
            <h1>Set New Password</h1>
            <p className="rp-sub">Enter your new password below. Make it strong and memorable.</p>

            {error && <div className="rp-error">⚠️ {error}</div>}

            <label>New Password</label>
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleReset()}
            />

            <label>Confirm New Password</label>
            <input
              type="password"
              placeholder="Repeat your new password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleReset()}
            />

            <div className="rp-strength">
              <div className={`rp-bar ${password.length >= 6 ? 'ok' : ''} ${password.length >= 10 ? 'good' : ''} ${password.length >= 14 ? 'strong' : ''}`}></div>
              <span>{password.length === 0 ? '' : password.length < 6 ? 'Too short' : password.length < 10 ? 'Fair' : password.length < 14 ? 'Good' : 'Strong ✓'}</span>
            </div>

            <button className="rp-btn" onClick={handleReset} disabled={loading}>
              {loading ? '⏳ Resetting...' : 'Reset My Password →'}
            </button>

            <Link to="/" className="rp-back">← Back to Stavera Home</Link>
          </>
        )}
      </div>
    </div>
  )
}
