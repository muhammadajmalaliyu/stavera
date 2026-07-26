import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [modal, setModal] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const location = useLocation()

  // If user was redirected here because they tried a protected route
  useEffect(() => {
    if (location.state?.authRequired) {
      setModal('login')
    }
  }, [location.state])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [location])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <Link to="/" className="nav-logo">
          <div className="logo-mark">S</div>
          <span className="logo-text">Stav<span>era</span></span>
        </Link>

        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <li><Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link></li>
          <li><Link to="/how-it-works" className={location.pathname === '/how-it-works' ? 'active' : ''}>How It Works</Link></li>
          <li><Link to="/browse" className={location.pathname === '/browse' ? 'active' : ''}>Browse Staff</Link></li>
          <li><Link to="/employers" className={location.pathname === '/employers' ? 'active' : ''}>For Employers</Link></li>
          <li><Link to="/workers" className={location.pathname === '/workers' ? 'active' : ''}>For Workers</Link></li>
          <li><Link to="/payments" className={location.pathname === '/payments' ? 'active' : ''}>Pricing</Link></li>
          {user && (
            <>
              <li className="mobile-divider" />
              <li><Link to="/dashboard" className="mobile-dashboard-link">📊 My Dashboard</Link></li>
              <li><button className="mobile-logout-btn" onClick={handleLogout}>🚪 Sign Out</button></li>
            </>
          )}
          {!user && (
            <>
              <li className="mobile-divider" />
              <li><button className="mobile-signin-btn" onClick={() => { setMenuOpen(false); setModal('login') }}>Sign In</button></li>
              <li><button className="mobile-register-btn" onClick={() => { setMenuOpen(false); setModal('register') }}>Get Started</button></li>
            </>
          )}
        </ul>

        <div className="nav-actions">
          {user ? (
            <div className="nav-user">
              <div className="nav-user-av">
                {user.fullName?.charAt(0).toUpperCase()}
              </div>
              <div className="nav-user-info">
                <span className="nav-user-name">{user.fullName?.split(' ')[0]}</span>
                <span className="nav-user-role">{user.role}</span>
              </div>
                  <Link to="/dashboard" className="btn-ghost" style={{fontSize:'13px',padding:'8px 14px'}}>
                {user.role === 'admin' ? '⚙️ Admin' : '📊 Dashboard'}
              </Link>
              <button className="btn-ghost logout-btn" onClick={handleLogout}>Sign Out</button>
            </div>
          ) : (
            <>
              <button className="btn-ghost" onClick={() => setModal('login')}>Sign In</button>
              <button className="btn-primary" onClick={() => setModal('register')}>Get Started</button>
            </>
          )}
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span className={menuOpen ? 'open' : ''}></span>
            <span className={menuOpen ? 'open' : ''}></span>
            <span className={menuOpen ? 'open' : ''}></span>
          </button>
        </div>
      </nav>

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            {modal === 'login' && (
              <LoginForm
                onSwitch={() => setModal('register')}
                onClose={() => setModal(null)}
              />
            )}
            {modal === 'register' && (
              <RegisterForm
                onSwitch={() => setModal('login')}
                onClose={() => setModal(null)}
              />
            )}
          </div>
        </div>
      )}
    </>
  )
}

function LoginForm({ onSwitch, onClose }) {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSent, setForgotSent] = useState(false)
  const [forgotLoading, setForgotLoading] = useState(false)
  const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields.'); return }
    setLoading(true); setError('')
    const data = await login(email, password)
    setLoading(false)
    if (data.success) {
      setDone(true)
      setTimeout(() => {
        onClose()
        const role = data.user?.role
        if (role === 'worker') window.location.href = '/worker-dashboard'
        else if (role === 'employer') window.location.href = '/employer-dashboard'
        else if (role === 'admin') window.location.href = '/admin'
      }, 1000)
    } else {
      setError(data.message || 'Invalid email or password.')
    }
  }

  const handleForgot = async () => {
    if (!forgotEmail) { setError('Please enter your email.'); return }
    setForgotLoading(true); setError('')
    try {
      const res = await fetch(`${API}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      })
      const data = await res.json()
      if (data.success) setForgotSent(true)
      else setError(data.message || 'Failed to send reset email.')
    } catch { setError('Connection error. Please try again.') }
    setForgotLoading(false)
  }

  const handleGoogle = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId) {
      setError('Google login not configured yet.')
      return
    }
    // Load Google Identity Services
    if (!document.getElementById('google-gsi')) {
      const script = document.createElement('script')
      script.id = 'google-gsi'
      script.src = 'https://accounts.google.com/gsi/client'
      script.onload = () => initGoogle(clientId)
      document.body.appendChild(script)
    } else {
      initGoogle(clientId)
    }
  }

  const initGoogle = (clientId) => {
    window.google?.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        setLoading(true); setError('')
        try {
          const res = await fetch(`${API}/auth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ credential: response.credential })
          })
          const data = await res.json()
          if (data.success) {
            localStorage.setItem('stavera_token', data.token)
            window.location.href = data.user?.role === 'worker' ? '/worker-dashboard' : '/employer-dashboard'
          } else if (data.needsRole) {
            setError('New Google account — please Register and choose your role first.')
          } else {
            setError(data.message || 'Google login failed.')
          }
        } catch { setError('Google login failed. Try again.') }
        setLoading(false)
      }
    })
    window.google?.accounts.id.prompt()
  }

  if (done) return (
    <div className="modal-success">
      <div className="success-icon">👋</div>
      <h3>Welcome back!</h3>
      <p>You are now signed in to Stavera.</p>
    </div>
  )

  if (showForgot) return (
    <div className="modal-form">
      <div className="modal-badge indigo">Reset Password</div>
      <h2>Forgot your password?</h2>
      <p className="modal-sub">Enter your email and we will send you a reset link.</p>
      {forgotSent ? (
        <div className="forgot-success">
          <div style={{fontSize:48,marginBottom:14}}>📧</div>
          <h3>Check your email!</h3>
          <p>We sent a password reset link to <strong>{forgotEmail}</strong>. Check your inbox (and spam folder).</p>
          <button className="btn-primary full" style={{marginTop:20}} onClick={() => { setShowForgot(false); setForgotSent(false) }}>Back to Sign In</button>
        </div>
      ) : (
        <>
          {error && <div className="modal-error">⚠️ {error}</div>}
          <label>Email Address</label>
          <input type="email" placeholder="you@email.com" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleForgot()} />
          <button className="btn-primary full" onClick={handleForgot} disabled={forgotLoading}>
            {forgotLoading ? '⏳ Sending...' : 'Send Reset Link →'}
          </button>
          <p className="modal-switch"><span onClick={() => { setShowForgot(false); setError('') }}>← Back to Sign In</span></p>
        </>
      )}
    </div>
  )

  return (
    <div className="modal-form">
      <div className="modal-badge indigo">Sign In</div>
      <h2>Welcome back</h2>
      <p className="modal-sub">Access your Stavera account</p>

      {/* Google Sign In */}
      <button className="google-btn" onClick={handleGoogle} disabled={loading}>
        <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.17z"/><path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/><path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/><path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/></svg>
        Continue with Google
      </button>

      <div className="auth-divider"><span>or sign in with email</span></div>

      {error && <div className="modal-error">⚠️ {error}</div>}
      <label>Email Address</label>
      <input type="email" placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} />
      <label>Password</label>
      <input type="password" placeholder="Your password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} />

      <div className="forgot-link-row">
        <span onClick={() => { setShowForgot(true); setError('') }} className="forgot-link">Forgot password?</span>
      </div>

      <button className="btn-primary full" onClick={handleLogin} disabled={loading}>
        {loading ? '⏳ Signing in...' : 'Sign In →'}
      </button>
      <p className="modal-switch">No account? <span onClick={onSwitch}>Register here</span></p>
    </div>
  )
}

function RegisterForm({ onSwitch, onClose }) {
  const { register } = useAuth()
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', password: '', confirmPassword: '',
    organisationName: '', state: '', primarySkill: '', nin: '', experienceYears: '', availability: ''
  })

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const handleRegister = async () => {
    setError('')
    if (!form.fullName || !form.email || !form.phone || !form.password) {
      setError('Please fill in all required fields.'); return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.'); return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.'); return
    }
    setLoading(true)
    const payload = { ...form, role }
    delete payload.confirmPassword
    const data = await register(payload)
    setLoading(false)
    if (data.success) {
      setDone(true)
      setTimeout(() => {
        onClose()
        const role = data.user?.role
        if (role === 'worker') window.location.href = '/worker-dashboard'
        else if (role === 'employer') window.location.href = '/employer-dashboard'
      }, 1200)
    } else {
      setError(data.message || 'Registration failed. Please try again.')
    }
  }

  if (done) return (
    <div className="modal-success">
      <div className="success-icon">🎉</div>
      <h3>Welcome to Stavera!</h3>
      <p>Your account has been created successfully. You are now signed in.</p>
    </div>
  )

  const handleGoogleRegister = (selectedRole) => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
    if (!clientId) { setError('Google login not configured yet.'); return }
    if (!document.getElementById('google-gsi')) {
      const script = document.createElement('script')
      script.id = 'google-gsi'
      script.src = 'https://accounts.google.com/gsi/client'
      script.onload = () => initGoogleReg(clientId, selectedRole, API)
      document.body.appendChild(script)
    } else {
      initGoogleReg(clientId, selectedRole, API)
    }
  }

  const initGoogleReg = (clientId, selectedRole, API) => {
    window.google?.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        setLoading(true)
        try {
          const res = await fetch(`${API}/auth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ credential: response.credential, role: selectedRole })
          })
          const data = await res.json()
          if (data.success) {
            localStorage.setItem('stavera_token', data.token)
            window.location.href = data.user?.role === 'worker' ? '/worker-dashboard' : '/employer-dashboard'
          } else {
            setError(data.message || 'Google registration failed.')
          }
        } catch { setError('Google registration failed.') }
        setLoading(false)
      }
    })
    window.google?.accounts.id.prompt()
  }

  if (!role) return (
    <div className="modal-form">
      <div className="modal-badge coral">Join Stavera</div>
      <h2>I am a...</h2>
      <p className="modal-sub">Choose how you will use Stavera</p>
      <div className="role-cards">
        <div className="role-card" onClick={() => setRole('employer')}>
          <span className="role-icon">🏢</span>
          <strong>Employer</strong>
          <p>I need to hire verified staff</p>
        </div>
        <div className="role-card" onClick={() => setRole('worker')}>
          <span className="role-icon">💼</span>
          <strong>Worker</strong>
          <p>I am looking for employment</p>
        </div>
      </div>
      <div className="auth-divider" style={{margin:'16px 0'}}><span>or register quickly with Google</span></div>
      <div style={{display:'flex',gap:10}}>
        <button className="google-btn" style={{flex:1,fontSize:12}} onClick={() => handleGoogleRegister('employer')}>
          <svg width="16" height="16" viewBox="0 0 18 18"><path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.17z"/><path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/><path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/><path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/></svg>
          Google as Employer
        </button>
        <button className="google-btn" style={{flex:1,fontSize:12}} onClick={() => handleGoogleRegister('worker')}>
          <svg width="16" height="16" viewBox="0 0 18 18"><path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.17z"/><path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/><path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/><path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/></svg>
          Google as Worker
        </button>
      </div>
      <p className="modal-switch">Have an account? <span onClick={onSwitch}>Sign in</span></p>
    </div>
  )

  return (
    <div className="modal-form">
      <div className={`modal-badge ${role === 'employer' ? 'indigo' : 'coral'}`}>
        {role === 'employer' ? '🏢 Employer Registration' : '💼 Worker Registration'}
      </div>
      <h2>{role === 'employer' ? 'Hire great staff' : 'Find great work'}</h2>
      {error && <div className="modal-error">⚠️ {error}</div>}

      <div className="form-row">
        <div>
          <label>Full Name *</label>
          <input placeholder="Your full name" value={form.fullName} onChange={set('fullName')} />
        </div>
        <div>
          <label>Phone Number *</label>
          <input placeholder="080XXXXXXXX" value={form.phone} onChange={set('phone')} />
        </div>
      </div>

      <label>Email Address *</label>
      <input type="email" placeholder="you@email.com" value={form.email} onChange={set('email')} />

      <label>State</label>
      <select value={form.state} onChange={set('state')}>
        <option value="">Select state...</option>
        {['Lagos','Abuja (FCT)','Ogun','Rivers','Kano','Oyo','Enugu','Kaduna','Anambra','Delta','Ondo','Edo','Katsina','Borno','Cross River','Other'].map(s => (
          <option key={s}>{s}</option>
        ))}
      </select>

      {role === 'employer' && (
        <>
          <label>Organisation / Household Name</label>
          <input placeholder="Company name or 'Private Household'" value={form.organisationName} onChange={set('organisationName')} />
        </>
      )}

      {role === 'worker' && (
        <>
          <div className="form-row">
            <div>
              <label>Primary Skill *</label>
              <select value={form.primarySkill} onChange={set('primarySkill')}>
                <option value="">Select skill...</option>
                {['Nanny / Babysitter','Cook / Chef','Housekeeper / Cleaner','Driver','Elderly Caregiver','Gardener','Office Cleaner','Office Assistant','Security Guard','Facility Maintenance'].map(s => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Years of Experience</label>
              <select value={form.experienceYears} onChange={set('experienceYears')}>
                <option value="">Select...</option>
                <option value="0">Less than 1 year</option>
                <option value="2">1–3 years</option>
                <option value="4">3–5 years</option>
                <option value="6">5+ years</option>
              </select>
            </div>
          </div>
          <label>Availability</label>
          <select value={form.availability} onChange={set('availability')}>
            <option value="">Select...</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="live-in">Live-in</option>
            <option value="flexible">Flexible</option>
          </select>
          <label>NIN (National Identification Number)</label>
          <input placeholder="11-digit NIN" maxLength={11} value={form.nin} onChange={set('nin')} />
          <div className="nin-note">🔒 Your NIN is encrypted and used only for identity verification.</div>
        </>
      )}

      <div className="form-row">
        <div>
          <label>Password *</label>
          <input type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} />
        </div>
        <div>
          <label>Confirm Password *</label>
          <input type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={set('confirmPassword')} />
        </div>
      </div>

      <button
        className="btn-primary full"
        onClick={handleRegister}
        disabled={loading}
        style={{ marginTop: 16 }}
      >
        {loading ? '⏳ Creating account...' : 'Create My Account →'}
      </button>
      <p className="modal-switch">
        Already registered? <span onClick={onSwitch}>Sign in</span>
      </p>
    </div>
  )
}
