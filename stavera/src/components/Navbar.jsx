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

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields.'); return }
    setLoading(true); setError('')
    const data = await login(email, password)
    setLoading(false)
    if (data.success) {
      setDone(true)
      setTimeout(() => {
        onClose()
        // Redirect to dashboard based on role
        const role = data.user?.role
        if (role === 'worker') window.location.href = '/worker-dashboard'
        else if (role === 'employer') window.location.href = '/employer-dashboard'
        else if (role === 'admin') window.location.href = '/admin'
      }, 1000)
    } else {
      setError(data.message || 'Invalid email or password.')
    }
  }

  if (done) return (
    <div className="modal-success">
      <div className="success-icon">👋</div>
      <h3>Welcome back!</h3>
      <p>You are now signed in to Stavera.</p>
    </div>
  )

  return (
    <div className="modal-form">
      <div className="modal-badge indigo">Sign In</div>
      <h2>Welcome back</h2>
      <p className="modal-sub">Access your Stavera account</p>
      {error && <div className="modal-error">⚠️ {error}</div>}
      <label>Email Address</label>
      <input
        type="email"
        placeholder="you@email.com"
        value={email}
        onChange={e => setEmail(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handleLogin()}
      />
      <label>Password</label>
      <input
        type="password"
        placeholder="Your password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handleLogin()}
      />
      <button
        className="btn-primary full"
        onClick={handleLogin}
        disabled={loading}
      >
        {loading ? '⏳ Signing in...' : 'Sign In →'}
      </button>
      <p className="modal-switch">
        No account? <span onClick={onSwitch}>Register here</span>
      </p>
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
