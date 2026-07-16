import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Navigate, Link } from 'react-router-dom'
import './EmployerDashboard.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const SAMPLE_WORKERS = [
  { id:1, name:'Fatima Abubakar', role:'Nanny', loc:'Lagos', rate:'₦35,000/mo', rating:4.9, initials:'FA', color:'#4F46E5', verified:true },
  { id:2, name:'Amaka Taiwo', role:'Cook & Housekeeper', loc:'Lagos', rate:'₦28,000/mo', rating:4.7, initials:'AT', color:'#FF4D4D', verified:true },
  { id:3, name:'Chukwuemeka Obi', role:'Driver', loc:'Lagos', rate:'₦45,000/mo', rating:4.8, initials:'CO', color:'#10B981', verified:true },
  { id:4, name:'Ngozi Eze', role:'Office Cleaner', loc:'Lagos', rate:'₦25,000/mo', rating:4.8, initials:'NE', color:'#8B5CF6', verified:true },
]

export default function EmployerDashboard() {
  const { user, token, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [contacted, setContacted] = useState([])
  const [jobForm, setJobForm] = useState({ title:'', role:'', location:'', budget:'', description:'' })
  const [jobPosted, setJobPosted] = useState(false)

  const initials = user.fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)
  const orgName = user.organisationName || user.fullName

  return (
    <div className="ed-page">

      {/* SIDEBAR */}
      <aside className="ed-sidebar">
        <div className="ed-logo">
          <div className="ed-logo-mark">S</div>
          <span>Stav<span>era</span></span>
        </div>
        <div className="ed-profile-mini">
          <div className="ed-av">{initials}</div>
          <div>
            <strong>{user.fullName?.split(' ')[0]}</strong>
            <span>{orgName}</span>
          </div>
        </div>
        <nav className="ed-nav">
          {[
            { id:'overview', icon:'📊', label:'Overview' },
            { id:'find', icon:'🔍', label:'Find Staff' },
            { id:'post', icon:'📝', label:'Post a Job' },
            { id:'myjobs', icon:'📋', label:'My Job Posts' },
            { id:'hired', icon:'⭐', label:'Rate & Review' },
            { id:'account', icon:'👤', label:'My Account' },
          ].map(item => (
            <button
              key={item.id}
              className={`ed-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <Link to="/" className="ed-home-btn">🏠 Back to Home</Link>
        <button className="ed-logout" onClick={logout}>Sign Out</button>
      </aside>

      {/* MAIN */}
      <main className="ed-main">

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="ed-content fade-up">
            <div className="ed-welcome">
              <div>
                <h1>Welcome, {user.fullName?.split(' ')[0]}! 👋</h1>
                <p>Find trusted, verified staff for your home or office through Stavera.</p>
              </div>
              <Link to="/payments" className="ed-upgrade-btn">⭐ Upgrade to Premium</Link>
            </div>

            <div className="ed-stats">
              {[
                { icon:'💼', label:'Jobs Posted', value:'0', color:'#4F46E5' },
                { icon:'👷', label:'Staff Hired', value:'0', color:'#10B981' },
                { icon:'🔍', label:'Candidates Viewed', value:contacted.length, color:'#F59E0B' },
                { icon:'📋', label:'Your Plan', value: user.plan || 'Basic', color:'#FF4D4D' },
              ].map(s => (
                <div key={s.label} className="ed-stat" style={{'--sc': s.color}}>
                  <span className="ed-stat-icon">{s.icon}</span>
                  <span className="ed-stat-value">{s.value}</span>
                  <span className="ed-stat-label">{s.label}</span>
                </div>
              ))}
            </div>

            {/* QUICK ACTIONS */}
            <div className="ed-quick-actions">
              <h3>What would you like to do?</h3>
              <div className="ed-action-cards">
                <div className="ed-action-card" onClick={() => setActiveTab('find')}>
                  <span>🔍</span>
                  <strong>Browse Verified Staff</strong>
                  <p>Search our database of 4,200+ verified workers</p>
                </div>
                <div className="ed-action-card" onClick={() => setActiveTab('post')}>
                  <span>📝</span>
                  <strong>Post a Job</strong>
                  <p>Let workers apply directly to your listing</p>
                </div>
                <div className="ed-action-card" onClick={() => window.location.href='/how-it-works'}>
                  <span>❓</span>
                  <strong>How It Works</strong>
                  <p>Learn how Stavera's hiring process works</p>
                </div>
              </div>
            </div>

            {/* FEATURED WORKERS */}
            <div className="ed-featured">
              <div className="ed-section-header">
                <h3>✨ Recommended staff near you</h3>
                <button onClick={() => setActiveTab('find')}>See all →</button>
              </div>
              <div className="ed-workers-preview">
                {SAMPLE_WORKERS.slice(0,2).map(w => (
                  <div key={w.id} className="ed-worker-mini">
                    <div className="ed-worker-av" style={{background: w.color}}>{w.initials}</div>
                    <div className="ed-worker-info">
                      <strong>{w.name}</strong>
                      <span>{w.role} · {w.loc}</span>
                      <span className="ed-worker-rate">{w.rate}</span>
                    </div>
                    <div className="ed-worker-right">
                      {w.verified && <span className="ed-verified">✓ Verified</span>}
                      <span className="ed-stars">★ {w.rating}</span>
                      <button
                        className="ed-contact-btn"
                        onClick={() => setContacted(p => p.includes(w.id) ? p : [...p, w.id])}
                      >
                        {contacted.includes(w.id) ? '✓ Requested' : 'Request'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FIND STAFF */}
        {activeTab === 'find' && (
          <div className="ed-content fade-up">
            <h2>🔍 Find Verified Staff</h2>
            <p className="ed-tab-sub">Browse our pool of background-checked, certified workers.</p>
            <div className="ed-workers-grid">
              {SAMPLE_WORKERS.map(w => (
                <div key={w.id} className="ed-worker-card">
                  <div className="ed-wc-header">
                    <div className="ed-wc-av" style={{background: w.color}}>{w.initials}</div>
                    {w.verified && <span className="ed-verified">✓ Verified</span>}
                  </div>
                  <h3>{w.name}</h3>
                  <p className="ed-wc-role">{w.role} · {w.loc}</p>
                  <div className="ed-wc-footer">
                    <span className="ed-wc-rate">{w.rate}</span>
                    <span className="ed-wc-stars">★ {w.rating}</span>
                  </div>
                  <button
                    className={`ed-request-btn ${contacted.includes(w.id) ? 'requested' : ''}`}
                    onClick={() => setContacted(p => p.includes(w.id) ? p : [...p, w.id])}
                  >
                    {contacted.includes(w.id) ? '✓ Staff Requested' : 'Request This Worker'}
                  </button>
                </div>
              ))}
            </div>
            <div style={{textAlign:'center', marginTop:32}}>
              <Link to="/browse" className="ed-browse-all">Browse All 10+ Workers →</Link>
            </div>
          </div>
        )}

        {/* POST A JOB */}
        {activeTab === 'post' && (
          <div className="ed-content fade-up">
            <h2>📝 Post a Job</h2>
            <p className="ed-tab-sub">Workers matching your requirements will apply directly.</p>
            {jobPosted ? (
              <div className="ed-job-success">
                <span>🎉</span>
                <h3>Job Posted Successfully!</h3>
                <p>Your listing is now live. Verified workers will start applying shortly. We will notify you by email for every new application.</p>
                <button onClick={() => { setJobPosted(false); setJobForm({ title:'', role:'', location:'', budget:'', description:'' }) }}>
                  Post Another Job
                </button>
              </div>
            ) : (
              <div className="ed-job-form">
                <div className="ed-form-row">
                  <div className="ed-field">
                    <label>Job Title *</label>
                    <input placeholder="e.g. Full-time Nanny needed" value={jobForm.title} onChange={e => setJobForm(f=>({...f,title:e.target.value}))} />
                  </div>
                  <div className="ed-field">
                    <label>Role / Category *</label>
                    <select value={jobForm.role} onChange={e => setJobForm(f=>({...f,role:e.target.value}))}>
                      <option value="">Select role...</option>
                      {['Nanny / Babysitter','Cook / Chef','Housekeeper / Cleaner','Driver','Elderly Caregiver','Gardener','Office Cleaner','Office Assistant','Security Guard'].map(r=><option key={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
                <div className="ed-form-row">
                  <div className="ed-field">
                    <label>Location *</label>
                    <input placeholder="e.g. Lekki, Lagos" value={jobForm.location} onChange={e => setJobForm(f=>({...f,location:e.target.value}))} />
                  </div>
                  <div className="ed-field">
                    <label>Monthly Budget</label>
                    <select value={jobForm.budget} onChange={e => setJobForm(f=>({...f,budget:e.target.value}))}>
                      <option value="">Select range...</option>
                      {['₦50,000 – ₦75,000','₦75,000 – ₦150,000','₦150,000 – ₦250,000','₦250,000+'].map(b=><option key={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
                <div className="ed-field">
                  <label>Additional Requirements</label>
                  <textarea placeholder="e.g. Must speak Yoruba, live-in preferred, female only, experience with toddlers..." rows={4} value={jobForm.description} onChange={e => setJobForm(f=>({...f,description:e.target.value}))} />
                </div>
                <button
                  className="ed-post-btn"
                  onClick={async () => {
                    if (!jobForm.title || !jobForm.role) return
                    try {
                      await fetch(`${API}/jobs`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                        body: JSON.stringify({
                          title: jobForm.title,
                          role: jobForm.role,
                          workType: 'home',
                          location: { state: jobForm.location || user.state || 'Lagos', city: jobForm.location },
                          salaryMax: parseInt((jobForm.budget || '0').replace(/[^0-9]/g,'')),
                          description: jobForm.description,
                          status: 'open'
                        })
                      })
                    } catch {}
                    setJobPosted(true)
                  }}
                >
                  Post Job Now →
                </button>
              </div>
            )}
          </div>
        )}

        {/* MY JOBS */}
        {activeTab === 'myjobs' && (
          <div className="ed-content fade-up">
            <h2>📋 My Job Posts</h2>
            <p className="ed-tab-sub">Manage your active and past job listings.</p>
            <div className="ed-empty">
              <span>📭</span>
              <h3>No jobs posted yet</h3>
              <p>Post your first job and start receiving applications from verified workers.</p>
              <button onClick={() => setActiveTab('post')}>Post a Job Now</button>
            </div>
          </div>
        )}

        {/* RATE & REVIEW */}
        {activeTab === 'hired' && <RateReviewTab token={token} user={user} />}

        {/* ACCOUNT */}
        {activeTab === 'account' && (
          <div className="ed-content fade-up">
            <h2>👤 My Account</h2>
            <div className="ed-account-card">
              <div className="ed-account-av">{initials}</div>
              <div>
                <h3>{user.fullName}</h3>
                <p>{orgName} · Employer</p>
              </div>
            </div>
            <div className="ed-info-grid">
              <div className="ed-info-item"><label>Full Name</label><p>{user.fullName}</p></div>
              <div className="ed-info-item"><label>Email</label><p>{user.email}</p></div>
              <div className="ed-info-item"><label>Phone</label><p>{user.phone}</p></div>
              <div className="ed-info-item"><label>State</label><p>{user.state || '—'}</p></div>
              <div className="ed-info-item"><label>Organisation</label><p>{orgName}</p></div>
              <div className="ed-info-item"><label>Current Plan</label><p style={{color:'var(--indigo)',fontWeight:700}}>{user.plan || 'Basic'}</p></div>
            </div>
            <Link to="/payments" className="ed-upgrade-link">⭐ Upgrade to Premium — ₦5,000/month</Link>

            <div className="ed-txn-section">
              <h3>💳 Transaction History</h3>
              <div className="ed-txn-empty">
                <span>📭</span>
                <p>No transactions yet. Upgrade to Premium or purchase a worker badge to see your payment history here.</p>
                <Link to="/payments">View Plans →</Link>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  )
}


// ── RATE & REVIEW COMPONENT ───────────────────────
function RateReviewTab({ token, user }) {
  const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
  const [workerId, setWorkerId] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    if (!workerId) { setError('Please enter the worker ID or name'); return }
    if (!comment) { setError('Please write a short comment'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch(`${API}/workers/${workerId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ rating, comment })
      })
      const data = await res.json()
      if (data.success) setSubmitted(true)
      else setError(data.message || 'Could not submit review')
    } catch {
      setError('Connection error. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div className="ed-content fade-up">
      <h2>⭐ Rate & Review a Worker</h2>
      <p className="ed-tab-sub">
        Rate workers you have hired through Stavera. Your reviews help other employers make better hiring decisions
        and reward excellent workers with higher visibility on the platform.
      </p>
      {submitted ? (
        <div className="ed-review-success">
          <span>🎉</span>
          <h3>Review Submitted!</h3>
          <p>Thank you for rating this worker. Your feedback helps build a trustworthy Stavera community.</p>
          <button onClick={() => { setSubmitted(false); setComment(''); setWorkerId(''); setRating(5) }}>
            Rate Another Worker
          </button>
        </div>
      ) : (
        <div className="ed-review-form">
          <div className="ed-review-note">
            <span>ℹ️</span>
            <p>To review a worker, you need their Stavera Worker ID. This can be found on their profile page in the Browse Staff section, or from your placement confirmation email.</p>
          </div>

          {error && <div className="ed-review-error">⚠️ {error}</div>}

          <div className="ed-field">
            <label>Worker Stavera ID *</label>
            <input placeholder="e.g. 6872abc123def456..." value={workerId} onChange={e => setWorkerId(e.target.value)} />
            <small>Copy from the worker's profile URL or placement email</small>
          </div>

          <div className="ed-field">
            <label>Your Rating *</label>
            <div className="ed-star-selector">
              {[1,2,3,4,5].map(star => (
                <button
                  key={star}
                  className={`ed-star ${rating >= star ? 'active' : ''}`}
                  onClick={() => setRating(star)}
                >★</button>
              ))}
              <span className="ed-star-label">
                {['','Poor','Fair','Good','Very Good','Excellent'][rating]}
              </span>
            </div>
          </div>

          <div className="ed-review-cats">
            <label>Rate specific qualities (optional)</label>
            <div className="ed-cat-grid">
              {['Punctuality','Professionalism','Quality of Work','Communication'].map(cat => (
                <div key={cat} className="ed-cat-item">
                  <span>{cat}</span>
                  <div className="ed-cat-stars">
                    {[1,2,3,4,5].map(s => <span key={s} className="ed-mini-star">★</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ed-field">
            <label>Your Review *</label>
            <textarea
              rows={4}
              placeholder="Describe your experience with this worker. Was she/he reliable? Professional? Would you hire again?"
              value={comment}
              onChange={e => setComment(e.target.value)}
            />
          </div>

          <button className="ed-submit-review" onClick={submit} disabled={loading}>
            {loading ? '⏳ Submitting...' : 'Submit Review →'}
          </button>

          <p style={{fontSize:12,color:'var(--gray-400)',marginTop:12,textAlign:'center'}}>
            Reviews are permanent and visible to all employers on the platform. Please be honest and fair.
          </p>
        </div>
      )}
    </div>
  )
}
